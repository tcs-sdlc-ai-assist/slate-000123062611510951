import { useRef, useEffect, useCallback } from 'react';
import PropTypes from 'prop-types';
import clsx from 'clsx';
import { useQuery } from '@tanstack/react-query';
import * as d3 from 'd3';
import { getGraph } from '../../api/notes';
import { LoadingSpinner } from '../ui/LoadingSpinner';
import { EmptyState } from '../ui/EmptyState';

/**
 * Resolve a CSS custom property value from the document root.
 * @param {string} name
 * @returns {string}
 */
function getCSSVar(name) {
  return getComputedStyle(document.documentElement).getPropertyValue(name).trim();
}

/**
 * D3 force-directed knowledge graph.
 */
export function GraphView({ activeNoteId, onSelectNote }) {
  const svgRef = useRef(null);
  const containerRef = useRef(null);
  const simulationRef = useRef(null);

  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: ['graph', activeNoteId],
    queryFn: () => getGraph(activeNoteId),
  });

  const nodes = data?.nodes ?? [];
  const edges = data?.edges ?? [];

  /* Build / update the D3 simulation whenever data changes */
  useEffect(() => {
    if (!svgRef.current || nodes.length === 0) return;

    const svg = d3.select(svgRef.current);
    const container = containerRef.current;
    const width = container?.clientWidth || 600;
    const height = container?.clientHeight || 400;

    svg.attr('viewBox', `0 0 ${width} ${height}`);

    /* Clear previous render */
    svg.selectAll('*').remove();

    /* Defs for gradient */
    const defs = svg.append('defs');
    const gradient = defs
      .append('linearGradient')
      .attr('id', 'node-gradient')
      .attr('x1', '0%')
      .attr('y1', '0%')
      .attr('x2', '100%')
      .attr('y2', '100%');
    gradient.append('stop').attr('offset', '0%').attr('stop-color', '#6366F1');
    gradient.append('stop').attr('offset', '100%').attr('stop-color', '#A855F7');

    /* Glow filter for active node */
    const filter = defs
      .append('filter')
      .attr('id', 'glow')
      .attr('x', '-50%')
      .attr('y', '-50%')
      .attr('width', '200%')
      .attr('height', '200%');
    filter
      .append('feGaussianBlur')
      .attr('stdDeviation', '4')
      .attr('result', 'coloredBlur');
    const feMerge = filter.append('feMerge');
    feMerge.append('feMergeNode').attr('in', 'coloredBlur');
    feMerge.append('feMergeNode').attr('in', 'SourceGraphic');

    /* Prepare data copies for D3 (D3 mutates them) */
    const nodeData = nodes.map((n) => ({ ...n }));
    const edgeData = edges.map((e) => ({ ...e }));

    /* Simulation */
    const simulation = d3
      .forceSimulation(nodeData)
      .force(
        'link',
        d3
          .forceLink(edgeData)
          .id((d) => d.id)
          .distance(100),
      )
      .force('charge', d3.forceManyBody().strength(-200))
      .force('center', d3.forceCenter(width / 2, height / 2))
      .force('collision', d3.forceCollide().radius(30));

    simulationRef.current = simulation;

    const borderColor = getCSSVar('--border') || '#2A3350';
    const mutedColor = getCSSVar('--foreground-muted') || '#94A3B8';

    /* Edges */
    const link = svg
      .append('g')
      .selectAll('line')
      .data(edgeData)
      .join('line')
      .attr('stroke', borderColor)
      .attr('stroke-width', 1.5)
      .attr('stroke-opacity', 0.6);

    /* Node groups */
    const node = svg
      .append('g')
      .selectAll('g')
      .data(nodeData)
      .join('g')
      .attr('cursor', 'pointer')
      .call(
        d3
          .drag()
          .on('start', (event, d) => {
            if (!event.active) simulation.alphaTarget(0.3).restart();
            d.fx = d.x;
            d.fy = d.y;
          })
          .on('drag', (event, d) => {
            d.fx = event.x;
            d.fy = event.y;
          })
          .on('end', (event, d) => {
            if (!event.active) simulation.alphaTarget(0);
            d.fx = null;
            d.fy = null;
          }),
      )
      .on('click', (_event, d) => {
        onSelectNote?.(d.id);
      });

    /* Node circles */
    node
      .append('circle')
      .attr('r', (d) => (d.id === activeNoteId ? 12 : 8))
      .attr('fill', 'url(#node-gradient)')
      .attr('stroke', (d) =>
        d.id === activeNoteId ? '#A855F7' : 'transparent',
      )
      .attr('stroke-width', (d) => (d.id === activeNoteId ? 2 : 0))
      .attr('filter', (d) => (d.id === activeNoteId ? 'url(#glow)' : null));

    /* Active node pulsing class */
    node
      .selectAll('circle')
      .filter((d) => d.id === activeNoteId)
      .classed('animate-pulse-glow', true);

    /* Labels */
    node
      .append('text')
      .text((d) => {
        const label = d.title || 'Untitled';
        return label.length > 20 ? label.slice(0, 18) + '…' : label;
      })
      .attr('x', 0)
      .attr('y', (d) => (d.id === activeNoteId ? 22 : 18))
      .attr('text-anchor', 'middle')
      .attr('fill', mutedColor)
      .attr('font-size', '11px')
      .attr('pointer-events', 'none');

    /* Tick */
    simulation.on('tick', () => {
      link
        .attr('x1', (d) => d.source.x)
        .attr('y1', (d) => d.source.y)
        .attr('x2', (d) => d.target.x)
        .attr('y2', (d) => d.target.y);

      node.attr('transform', (d) => `translate(${d.x},${d.y})`);
    });

    /* Cleanup */
    return () => {
      simulation.stop();
    };
  }, [nodes, edges, activeNoteId, onSelectNote]);

  /* Stop simulation on unmount */
  useEffect(() => {
    return () => {
      if (simulationRef.current) {
        simulationRef.current.stop();
      }
    };
  }, []);

  /* Loading */
  if (isLoading) {
    return (
      <div className="flex h-full items-center justify-center" aria-busy="true">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  /* Error */
  if (isError) {
    return (
      <EmptyState
        icon={
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={1.75}
            className="h-8 w-8"
            aria-hidden="true"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M12 9v3.75m9-.75a9 9 0 11-18 0 9 9 0 0118 0zm-9 3.75h.008v.008H12v-.008z"
            />
          </svg>
        }
        title="Failed to load graph"
        description={error?.message || 'Something went wrong.'}
        action="Retry"
        onAction={() => refetch()}
      />
    );
  }

  /* Empty */
  if (nodes.length === 0) {
    return (
      <EmptyState
        icon={
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={1.75}
            className="h-8 w-8"
            aria-hidden="true"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M7.5 21L3 16.5m0 0L7.5 12M3 16.5h13.5m0-13.5L21 7.5m0 0L16.5 12M21 7.5H7.5"
            />
          </svg>
        }
        title="No connections yet"
        description="Link notes with [[wiki-links]] to build your knowledge graph."
      />
    );
  }

  return (
    <div ref={containerRef} className="relative h-full w-full min-h-[300px]">
      <svg
        ref={svgRef}
        className="h-full w-full"
        preserveAspectRatio="xMidYMid meet"
        role="img"
        aria-label="Knowledge graph"
      />
    </div>
  );
}

GraphView.propTypes = {
  activeNoteId: PropTypes.string,
  onSelectNote: PropTypes.func,
};
