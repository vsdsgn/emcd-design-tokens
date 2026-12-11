import { ChartPlot, Sparkline } from '../../../packages/react/index.js';
import type { ChartPlotProps, ChartSeries, SparklineProps } from '../../../packages/react/index.js';

type Equal<A, B> = (<T>() => T extends A ? 1 : 2) extends (<T>() => T extends B ? 1 : 2) ? true : false;
type Assert<T extends true> = T;

type SeriesFormatInput = Assert<Equal<Parameters<NonNullable<ChartSeries['format']>>[0], number>>;
type PlotFormatInput = Assert<Equal<Parameters<NonNullable<ChartPlotProps['valueFormat']>>, [number, number]>>;
type AxisScale = Assert<Equal<NonNullable<ChartPlotProps['yLeft']>['ticks'], number[]>>;
type SharedData = Assert<Equal<NonNullable<SparklineProps['data']>, ChartSeries['data']>>;

const data = [0, null, -1, undefined, '', Number.NaN, Number.POSITIVE_INFINITY] as const;
const series: ChartSeries = { name: 'Начисления', data: [...data], format: value => value.toFixed(2) };

ChartPlot({ series: [series, { data: [1, 2, 3] }], valueFormat: (value, index) => `${index}: ${value.toFixed(8)}` });
Sparkline({ data: [...data] });
Sparkline({ series: [{ name: series.name, data: series.data }] });

// @ts-expect-error Flags are not a documented chart datum.
ChartPlot({ series: [{ data: [true] }] });
// @ts-expect-error Only the empty string represents a gap in a typed series.
Sparkline({ data: ['missing'] });
// @ts-expect-error Explicit axis ticks are numeric even when the series has gaps.
ChartPlot({ yLeft: { ticks: [null] }, series: [series] });
