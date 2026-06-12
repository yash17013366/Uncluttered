import { http } from './http';

export async function getReportsSummary(params: Record<string, unknown> = {}) {
  const { data } = await http.get('/reports/summary', { params });
  return data.data as Array<{ _id: string; count: number }>;
}

export async function getReportsThroughput(params: Record<string, unknown> = {}) {
  const { data } = await http.get('/reports/throughput', { params });
  return data.data as any[];
}

export async function getEmployeeAppraisals(params: Record<string, unknown> = {}) {
  const { data } = await http.get('/reports/appraisals', { params });
  return data.data as any[];
}
