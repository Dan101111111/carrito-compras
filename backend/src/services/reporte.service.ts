import PDFDocument from 'pdfkit';
import prisma from '../config/prisma';
import { dashboardService } from './dashboard.service';
import { AppError } from '../utils/AppError';

type PDFRow = string[];

type TableRowStyle = {
  backgroundColor?: string;
  textColor?: string;
  borderColor?: string;
};

type PDFTableRow = {
  cells: PDFRow;
  style?: TableRowStyle;
};

type MetricItem = {
  label: string;
  value: string;
  tone?: 'blue' | 'green' | 'yellow' | 'red' | 'purple' | 'gray';
};

type TableColumn = {
  header: string;
  width: number;
  align?: 'left' | 'center' | 'right';
};

type BarChartItem = {
  label: string;
  value: number;
  color?: string;
};

type DonutChartItem = {
  label: string;
  value: number;
  color: string;
};

const COLORS = {
  blue: '#2563eb',
  green: '#16a34a',
  yellow: '#ca8a04',
  red: '#dc2626',
  purple: '#7c3aed',
  gray: '#475569',
  border: '#dbe4f0',
  text: '#0f172a',
  muted: '#64748b',
  light: '#f8fafc',
};

const fmt = {
  fecha: (d: Date) => d.toLocaleDateString('es-PE', { day: '2-digit', month: '2-digit', year: 'numeric' }),
  fechaHora: (d: Date) => d.toLocaleString('es-PE', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' }),
  moneda: (n: number) => `S/ ${n.toFixed(2)}`,
  numero: (n: number) => n.toLocaleString('es-PE'),
  texto: (v: string | null | undefined, fallback = '-') => (v && v.trim() ? v.trim() : fallback),
  truncar: (v: string, max: number) => (v.length > max ? `${v.slice(0, max - 1)}…` : v),
};

function formatMetodoPago(metodo: string | null | undefined) {
  if (!metodo) return 'No especificado';

  const labels: Record<string, string> = {
    tarjeta: 'Tarjeta',
    yape: 'Yape',
    plin: 'Plin',
    transferencia: 'Transferencia',
    contraentrega: 'Contra entrega',
  };

  return labels[metodo.toLowerCase()] ?? metodo.charAt(0).toUpperCase() + metodo.slice(1);
}

function buildPDF(fn: (doc: PDFKit.PDFDocument) => void): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({ margin: 42, size: 'A4' });
    const chunks: Buffer[] = [];
    doc.on('data', (c: Buffer) => chunks.push(c));
    doc.on('end', () => resolve(Buffer.concat(chunks)));
    doc.on('error', reject);
    fn(doc);
    doc.end();
  });
}

function contentWidth(doc: PDFKit.PDFDocument) {
  return doc.page.width - doc.page.margins.left - doc.page.margins.right;
}

function pageBottom(doc: PDFKit.PDFDocument) {
  return doc.page.height - doc.page.margins.bottom;
}

function resetCursor(doc: PDFKit.PDFDocument) {
  doc.x = doc.page.margins.left;
}

function ensureSpace(doc: PDFKit.PDFDocument, requiredHeight: number) {
  if (doc.y + requiredHeight > pageBottom(doc) - 10) {
    doc.addPage();
    resetCursor(doc);
  }
}

function drawHeader(doc: PDFKit.PDFDocument, title: string, sub: string) {
  const x = doc.page.margins.left;
  const y = doc.y;
  const width = contentWidth(doc);
  doc.roundedRect(x, y, width, 72, 12).fill('#0f172a');
  doc.fillColor('#ffffff').font('Helvetica-Bold').fontSize(22).text(title, x + 18, y + 14, { width: width - 36 });
  doc.fillColor('#dbeafe').font('Helvetica').fontSize(10).text(sub, x + 18, y + 42, { width: width - 36 });
  doc.fillColor('#bfdbfe').fontSize(8).text(`Emitido: ${fmt.fechaHora(new Date())}`, x + 18, y + 56, { width: width - 36, align: 'right' });
  doc.fillColor(COLORS.text);
  doc.y = y + 92;
}

function drawSectionTitle(doc: PDFKit.PDFDocument, title: string, description?: string) {
  ensureSpace(doc, description ? 42 : 28);
  resetCursor(doc);
  const x = doc.page.margins.left;
  const width = contentWidth(doc);
  doc.fillColor(COLORS.text).font('Helvetica-Bold').fontSize(13).text(title, x, doc.y, { width, align: 'left' });
  if (description) {
    doc.moveDown(0.15);
    resetCursor(doc);
    doc.fillColor(COLORS.muted).font('Helvetica').fontSize(9).text(description, x, doc.y, { width, align: 'left' });
  }
  doc.moveDown(0.2);
  const y = doc.y;
  doc.moveTo(doc.page.margins.left, y).lineTo(doc.page.margins.left + contentWidth(doc), y).strokeColor(COLORS.border).lineWidth(1).stroke();
  doc.strokeColor('#000000').lineWidth(1);
  doc.moveDown(0.8);
}

function drawMetricCards(doc: PDFKit.PDFDocument, items: MetricItem[], columns = 3) {
  const gap = 12;
  const width = contentWidth(doc);
  const cardWidth = (width - gap * (columns - 1)) / columns;
  const cardHeight = 58;

  for (let i = 0; i < items.length; i += columns) {
    ensureSpace(doc, cardHeight + 10);
    const row = items.slice(i, i + columns);
    const y = doc.y;
    row.forEach((item, index) => {
      const x = doc.page.margins.left + index * (cardWidth + gap);
      const tone = item.tone ? COLORS[item.tone] : COLORS.blue;
      doc.roundedRect(x, y, cardWidth, cardHeight, 10).fillAndStroke('#ffffff', COLORS.border);
      doc.roundedRect(x, y, 5, cardHeight, 10).fill(tone);
      doc.fillColor(COLORS.muted).font('Helvetica').fontSize(8).text(item.label.toUpperCase(), x + 16, y + 12, { width: cardWidth - 28 });
      doc.fillColor(COLORS.text).font('Helvetica-Bold').fontSize(15).text(item.value, x + 16, y + 28, { width: cardWidth - 28 });
    });
    doc.fillColor(COLORS.text);
    doc.y = y + cardHeight + 12;
  }
}

function drawChartCard(doc: PDFKit.PDFDocument, title: string, height: number) {
  ensureSpace(doc, height + 48);
  resetCursor(doc);
  const x = doc.page.margins.left;
  const y = doc.y;
  const width = contentWidth(doc);
  doc.roundedRect(x, y, width, height, 12).fillAndStroke('#ffffff', COLORS.border);
  doc.fillColor(COLORS.text).font('Helvetica-Bold').fontSize(11).text(title, x + 16, y + 14, { width: width - 32, align: 'left' });
  doc.strokeColor(COLORS.border).moveTo(x + 16, y + 34).lineTo(x + width - 16, y + 34).stroke();
  doc.fillColor(COLORS.text).strokeColor('#000000');
  return { x, y, width };
}

function drawTable(doc: PDFKit.PDFDocument, columns: TableColumn[], rows: Array<PDFRow | PDFTableRow>) {
  const xStart = doc.page.margins.left;
  const totalWidth = columns.reduce((sum, col) => sum + col.width, 0);
  const cellPaddingX = 8;
  const cellPaddingY = 7;

  const drawHeaderRow = () => {
    ensureSpace(doc, 30);
    const y = doc.y;
    doc.roundedRect(xStart, y, totalWidth, 28, 8).fill('#e2e8f0');
    let x = xStart;
    columns.forEach((column) => {
      doc.fillColor(COLORS.text).font('Helvetica-Bold').fontSize(8.5).text(column.header, x + cellPaddingX, y + 9, {
        width: column.width - cellPaddingX * 2,
        align: column.align ?? 'left',
      });
      x += column.width;
    });
    doc.y = y + 34;
  };

  drawHeaderRow();

  rows.forEach((row, rowIndex) => {
    const rowData = Array.isArray(row) ? { cells: row } : row;
    doc.font('Helvetica').fontSize(8.5);
    const rowHeight = Math.max(
      24,
      ...rowData.cells.map((cell, index) => doc.heightOfString(cell, {
        width: columns[index].width - cellPaddingX * 2,
        align: columns[index].align ?? 'left',
      }) + cellPaddingY * 2)
    );

    if (doc.y + rowHeight > pageBottom(doc) - 12) {
      doc.addPage();
      drawHeaderRow();
    }

    const y = doc.y;
    const rowStyle = rowData.style;
    const rowBackgroundColor = rowStyle?.backgroundColor ?? (rowIndex % 2 === 0 ? '#ffffff' : COLORS.light);
    const rowTextColor = rowStyle?.textColor ?? COLORS.text;
    const rowBorderColor = rowStyle?.borderColor ?? COLORS.border;
    doc.roundedRect(xStart, y, totalWidth, rowHeight, 6).fill(rowBackgroundColor);
    doc.fillColor(rowTextColor);
    doc.strokeColor(rowBorderColor);

    let x = xStart;
    rowData.cells.forEach((cell, index) => {
      doc.text(cell, x + cellPaddingX, y + cellPaddingY, {
        width: columns[index].width - cellPaddingX * 2,
        align: columns[index].align ?? 'left',
      });
      x += columns[index].width;
    });

    doc.stroke();
    doc.fillColor(COLORS.text);
    doc.y = y + rowHeight + 4;
  });

  doc.fillColor(COLORS.text).strokeColor('#000000');
  doc.moveDown(0.6);
}

function drawAreaChart(doc: PDFKit.PDFDocument, title: string, items: BarChartItem[]) {
  if (!items.length) return;
  drawSectionTitle(doc, title);
  const card = drawChartCard(doc, 'Tendencia de ventas', 210);
  const paddingX = 24;
  const chartX = card.x + paddingX;
  const chartY = card.y + 54;
  const chartWidth = card.width - paddingX * 2;
  const chartHeight = 118;
  const baseY = chartY + chartHeight;
  const maxValue = Math.max(...items.map((item) => item.value), 1);
  const stepX = items.length > 1 ? chartWidth / (items.length - 1) : chartWidth / 2;
  const points = items.map((item, index) => {
    const x = chartX + (items.length > 1 ? stepX * index : chartWidth / 2);
    const y = baseY - (item.value / maxValue) * chartHeight;
    return { x, y, value: item.value, label: item.label };
  });

  doc.strokeColor('#cbd5e1');
  for (let i = 0; i <= 4; i += 1) {
    const y = chartY + (chartHeight / 4) * i;
    doc.moveTo(chartX, y).lineTo(chartX + chartWidth, y).stroke();
  }

  doc.save();
  doc.moveTo(points[0].x, baseY);
  points.forEach((point) => doc.lineTo(point.x, point.y));
  doc.lineTo(points[points.length - 1].x, baseY).closePath().fillOpacity(0.18).fill('#3b82f6');
  doc.restore();

  doc.strokeColor('#3b82f6').lineWidth(2);
  for (let i = 0; i < points.length - 1; i += 1) {
    doc.moveTo(points[i].x, points[i].y).lineTo(points[i + 1].x, points[i + 1].y).stroke();
  }

  points.forEach((point) => {
    doc.circle(point.x, point.y, 3).fillAndStroke('#3b82f6', '#ffffff');
    doc.fillColor(COLORS.text).font('Helvetica-Bold').fontSize(7).text(fmt.numero(point.value), point.x - 16, point.y - 16, { width: 32, align: 'center' });
    doc.fillColor(COLORS.muted).font('Helvetica').fontSize(7).text(point.label, point.x - 18, baseY + 8, { width: 36, align: 'center' });
  });

  doc.fillColor(COLORS.text).lineWidth(1);
  doc.y = card.y + 222;
}

function drawBarChart(doc: PDFKit.PDFDocument, title: string, items: BarChartItem[]) {
  if (!items.length) return;

  drawSectionTitle(doc, title);
  ensureSpace(doc, 210);

  const x = doc.page.margins.left;
  const y = doc.y;
  const width = contentWidth(doc);
  const height = 180;
  const padding = 18;
  const chartHeight = 110;
  const baseY = y + height - 38;
  const maxValue = Math.max(...items.map((item) => item.value), 1);
  const barGap = 10;
  const chartWidth = width - padding * 2;
  const barWidth = Math.max(22, Math.min(54, (chartWidth - barGap * (items.length - 1)) / items.length));

  doc.roundedRect(x, y, width, height, 12).fillAndStroke('#ffffff', COLORS.border);
  doc.strokeColor(COLORS.border).moveTo(x + padding, baseY).lineTo(x + width - padding, baseY).stroke();

  items.forEach((item, index) => {
    const barHeight = (item.value / maxValue) * chartHeight;
    const barX = x + padding + index * (barWidth + barGap);
    const barY = baseY - barHeight;
    const label = fmt.truncar(item.label, 13);
    const color = item.color ?? COLORS.blue;

    doc.roundedRect(barX, barY, barWidth, barHeight, 6).fill(color);
    doc.fillColor(COLORS.text).font('Helvetica-Bold').fontSize(7).text(fmt.numero(item.value), barX - 5, barY - 12, {
      width: barWidth + 10,
      align: 'center',
    });
    doc.fillColor(COLORS.muted).font('Helvetica').fontSize(7).text(label, barX - 8, baseY + 6, {
      width: barWidth + 16,
      align: 'center',
    });
  });

  doc.fillColor(COLORS.text);
  doc.y = y + height + 8;
}

function drawDonutChart(doc: PDFKit.PDFDocument, title: string, items: DonutChartItem[]) {
  if (!items.length) return;
  drawSectionTitle(doc, title);
  const card = drawChartCard(doc, 'Distribución por estado', 220);
  const total = items.reduce((sum, item) => sum + item.value, 0) || 1;
  const centerX = card.x + 145;
  const centerY = card.y + 120;
  const radius = 56;
  const innerRadius = 28;
  let currentAngle = -Math.PI / 2;

  items.forEach((item) => {
    const angle = (item.value / total) * Math.PI * 2;
    const steps = Math.max(12, Math.ceil(angle / (Math.PI / 18)));
    doc.save();
    doc.fillColor(item.color);
    doc.moveTo(centerX, centerY);
    for (let step = 0; step <= steps; step += 1) {
      const pointAngle = currentAngle + (angle * step) / steps;
      const px = centerX + Math.cos(pointAngle) * radius;
      const py = centerY + Math.sin(pointAngle) * radius;
      doc.lineTo(px, py);
    }
    doc.lineTo(centerX, centerY).fill();
    doc.restore();
    currentAngle += angle;
  });

  doc.circle(centerX, centerY, innerRadius).fill('#ffffff');
  doc.fillColor(COLORS.text).font('Helvetica-Bold').fontSize(15).text(fmt.numero(total), centerX - 24, centerY - 12, { width: 48, align: 'center' });
  doc.fillColor(COLORS.muted).font('Helvetica').fontSize(8).text('ÓRDENES', centerX - 28, centerY + 8, { width: 56, align: 'center' });

  let legendY = card.y + 58;
  items.forEach((item) => {
    const percentage = ((item.value / total) * 100).toFixed(0);
    doc.roundedRect(card.x + 248, legendY + 3, 10, 10, 3).fill(item.color);
    doc.fillColor(COLORS.text).font('Helvetica-Bold').fontSize(8.5).text(item.label, card.x + 264, legendY, { width: 150, align: 'left' });
    doc.fillColor(COLORS.muted).font('Helvetica').fontSize(8).text(`${fmt.numero(item.value)} · ${percentage}%`, card.x + 264, legendY + 12, { width: 120, align: 'left' });
    legendY += 28;
  });

  doc.fillColor(COLORS.text);
  doc.y = card.y + 232;
}

function drawHorizontalBarChart(doc: PDFKit.PDFDocument, title: string, items: BarChartItem[], valueLabel: string) {
  if (!items.length) return;
  drawSectionTitle(doc, title);
  const card = drawChartCard(doc, valueLabel, 220);
  const startX = card.x + 18;
  let rowY = card.y + 52;
  const labelWidth = 170;
  const barWidth = 230;
  const maxValue = Math.max(...items.map((item) => item.value), 1);

  items.slice(0, 6).forEach((item) => {
    const width = (item.value / maxValue) * barWidth;
    doc.fillColor(COLORS.text).font('Helvetica').fontSize(8.5).text(fmt.truncar(item.label, 24), startX, rowY + 4, { width: labelWidth, align: 'left' });
    doc.roundedRect(startX + labelWidth + 12, rowY + 4, barWidth, 12, 5).fill('#e2e8f0');
    doc.roundedRect(startX + labelWidth + 12, rowY + 4, Math.max(width, 8), 12, 5).fill(item.color ?? COLORS.purple);
    doc.fillColor(COLORS.text).font('Helvetica-Bold').fontSize(8).text(fmt.numero(item.value), startX + labelWidth + barWidth + 24, rowY + 3, { width: 42, align: 'right' });
    rowY += 26;
  });

  doc.fillColor(COLORS.text);
  doc.y = card.y + 232;
}

function drawFooter(doc: PDFKit.PDFDocument) {
  ensureSpace(doc, 64);
  resetCursor(doc);
  const x = doc.page.margins.left;
  const y = doc.y + 6;
  const width = contentWidth(doc);
  doc.roundedRect(x, y, width, 46, 10).fillAndStroke('#f8fafc', COLORS.border);
  doc.fillColor(COLORS.text).font('Helvetica-Bold').fontSize(9)
    .text('Generado por E-Commerce', x + 16, y + 12, { width: width - 32, align: 'left' });
  doc.fillColor(COLORS.muted).font('Helvetica').fontSize(8)
    .text(`Reporte emitido automáticamente el ${fmt.fechaHora(new Date())}. Documento para control administrativo y seguimiento comercial.`, x + 16, y + 25, { width: width - 32, align: 'left' });
  doc.fillColor(COLORS.text);
  doc.y = y + 58;
}

function formatEstadoInventario(stockDisponible: number, stockMinimo: number) {
  if (stockDisponible <= 0) return 'Sin stock';
  if (stockDisponible <= stockMinimo) return 'Bajo stock';
  return 'Disponible';
}

function getInventoryRowStyle(estado: string): TableRowStyle | undefined {
  if (estado === 'Sin stock') {
    return {
      backgroundColor: '#fee2e2',
      textColor: '#991b1b',
      borderColor: '#fca5a5',
    };
  }

  if (estado === 'Bajo stock') {
    return {
      backgroundColor: '#fef3c7',
      textColor: '#92400e',
      borderColor: '#fcd34d',
    };
  }

  return undefined;
}

export const reporteService = {
  async reporteVentas(desde: Date, hasta: Date): Promise<Buffer> {
    const [ordenes, dashboardKpisRaw, ventasDiariasRaw, ventasCategoriaRaw, ordenesEstadoRaw, topProductosRaw] = await Promise.all([
      prisma.ord_ordenes.findMany({
        where: { fecha_orden: { gte: desde, lte: hasta } },
        include: {
          estado: true,
          cliente: {
            include: {
              usuario: {
                select: {
                  nombre: true,
                  apellido: true,
                  email: true,
                },
              },
            },
          },
        },
        orderBy: { fecha_orden: 'desc' },
      }),
      dashboardService.getKPIs(),
      dashboardService.getVentasDiarias({ desde, hasta }),
      dashboardService.getVentasPorCategoria({ desde, hasta }),
      dashboardService.getOrdenesEstado({ desde, hasta }),
      dashboardService.getTopProductos({ desde, hasta }),
    ]);

    const totalVentas = ordenes.reduce((sum, orden) => sum + Number(orden.total), 0);
    const totalImpuestos = ordenes.reduce((sum, orden) => sum + Number(orden.impuestos), 0);
    const subtotalPeriodo = ordenes.reduce((sum, orden) => sum + Number(orden.subtotal), 0);
    const ticketPromedio = ordenes.length > 0 ? totalVentas / ordenes.length : 0;

    const ventasPorDia = (ventasDiariasRaw as Array<{ fecha: string; total: number; cantidad: number }>)
      .slice(-7)
      .map((item, index) => ({
        label: String(item.fecha).slice(5),
        value: Math.round(Number(item.total || 0)),
        color: ['#2563eb', '#0ea5e9', '#14b8a6', '#22c55e', '#eab308', '#f97316', '#8b5cf6'][index % 7],
      }));

    const ventasPorCategoria = (ventasCategoriaRaw as Array<{ categoria: string; total: number }>)
      .map((item, index) => ({
        label: item.categoria,
        value: Math.round(Number(item.total || 0)),
        color: ['#10b981', '#14b8a6', '#22c55e', '#84cc16', '#f59e0b', '#f97316'][index % 6],
      }))
      .slice(0, 6);

    const ordenesEstado = (ordenesEstadoRaw as Array<{ nombre: string; cantidad: number }>).map((item, index) => ({
      label: item.nombre,
      value: Number(item.cantidad || 0),
      color: ['#7c3aed', '#2563eb', '#22c55e', '#eab308', '#f97316', '#ef4444'][index % 6],
    }));

    const topProductos = (topProductosRaw as Array<{ nombre: string; cantidad_vendida: number }>)
      .map((item, index) => ({
        label: item.nombre,
        value: Number(item.cantidad_vendida || 0),
        color: ['#2563eb', '#0ea5e9', '#14b8a6', '#22c55e', '#eab308', '#f97316'][index % 6],
      }))
      .slice(0, 6);

    return buildPDF(doc => {
      drawHeader(doc, 'REPORTE DE VENTAS', `Período analizado: ${fmt.fecha(desde)} – ${fmt.fecha(hasta)}`);
      drawSectionTitle(doc, 'Resumen del período', 'Indicadores calculados con las órdenes del rango seleccionado.');
      drawMetricCards(doc, [
        { label: 'Total órdenes', value: fmt.numero(ordenes.length), tone: 'blue' },
        { label: 'Ventas del período', value: fmt.moneda(totalVentas), tone: 'green' },
        { label: 'Ticket promedio', value: fmt.moneda(ticketPromedio), tone: 'purple' },
        { label: 'Subtotal', value: fmt.moneda(subtotalPeriodo), tone: 'gray' },
        { label: 'Impuestos', value: fmt.moneda(totalImpuestos), tone: 'yellow' },
        { label: 'Pendientes globales', value: fmt.numero(Number(dashboardKpisRaw.ordenesPendientes || 0)), tone: 'red' },
      ]);
      drawSectionTitle(doc, 'Indicadores globales del dashboard', 'Referencia general del negocio al momento de emitir el reporte.');
      drawMetricCards(doc, [
        { label: 'Ventas acumuladas', value: fmt.moneda(Number(dashboardKpisRaw.ventasTotales || 0)), tone: 'blue' },
        { label: 'Ticket global', value: fmt.moneda(Number(dashboardKpisRaw.ticketPromedio || 0)), tone: 'green' },
        { label: 'Órdenes globales', value: fmt.numero(Number(dashboardKpisRaw.totalOrdenes || 0)), tone: 'purple' },
        { label: 'Productos activos', value: fmt.numero(Number(dashboardKpisRaw.totalProductos || 0)), tone: 'gray' },
      ], 2);
      drawAreaChart(doc, 'Tendencia diaria de ventas', ventasPorDia);
      drawBarChart(doc, 'Ventas por categoría', ventasPorCategoria);
      drawDonutChart(doc, 'Distribución de órdenes por estado', ordenesEstado);
      drawHorizontalBarChart(doc, 'Top productos vendidos', topProductos, 'Unidades vendidas');
      drawSectionTitle(doc, 'Órdenes incluidas en el reporte', 'Detalle resumido por cliente, método de pago y estado.');
      drawTable(doc, [
        { header: 'Código', width: 58 },
        { header: 'Fecha', width: 64 },
        { header: 'Cliente', width: 140 },
        { header: 'Estado', width: 76 },
        { header: 'Pago', width: 86 },
        { header: 'Total', width: 74, align: 'right' },
      ], ordenes.map((orden) => [
        fmt.truncar(orden.codigo, 10),
        fmt.fecha(orden.fecha_orden),
        fmt.truncar(`${orden.cliente.usuario.nombre ?? ''} ${orden.cliente.usuario.apellido ?? ''}`.trim() || orden.cliente.usuario.email, 24),
        fmt.truncar(orden.estado.nombre, 14),
        fmt.truncar(formatMetodoPago(orden.metodo_pago), 16),
        fmt.moneda(Number(orden.total)),
      ]));
      drawFooter(doc);
    });
  },

  async reporteInventario(): Promise<Buffer> {
    const [productos, dashboardKpisRaw] = await Promise.all([
      prisma.cat_productos.findMany({
        where: { activo: true },
        include: {
          categoria: true,
          marca: true,
          stock: true,
        },
        orderBy: { nombre: 'asc' },
      }),
      dashboardService.getKPIs(),
    ]);

    const analizados = productos.map((producto) => {
      const fisico = producto.stock?.stock_fisico ?? 0;
      const reservado = producto.stock?.stock_reservado ?? 0;
      const disponible = fisico - reservado;
      const estado = formatEstadoInventario(disponible, producto.stock_minimo);

      return {
        producto,
        fisico,
        reservado,
        disponible,
        estado,
      };
    });

    const sinStock = analizados.filter((item) => item.disponible <= 0).length;
    const stockBajo = analizados.filter((item) => item.disponible > 0 && item.disponible <= item.producto.stock_minimo).length;
    const disponibles = analizados.filter((item) => item.disponible > item.producto.stock_minimo).length;
    const valorInventario = analizados.reduce((sum, item) => sum + item.fisico * Number(item.producto.precio_venta), 0);
    const criticos = [...analizados].sort((a, b) => a.disponible - b.disponible).slice(0, 10);

    return buildPDF(doc => {
      drawHeader(doc, 'REPORTE DE INVENTARIO', 'Estado actual de stock, disponibilidad y alertas operativas.');
      drawSectionTitle(doc, 'Indicadores de inventario', 'Resumen operativo del stock activo en el sistema.');
      drawMetricCards(doc, [
        { label: 'Productos activos', value: fmt.numero(productos.length), tone: 'blue' },
        { label: 'Disponibles', value: fmt.numero(disponibles), tone: 'green' },
        { label: 'Bajo stock', value: fmt.numero(stockBajo), tone: 'yellow' },
        { label: 'Sin stock', value: fmt.numero(sinStock), tone: 'red' },
        { label: 'Valor inventario', value: fmt.moneda(valorInventario), tone: 'purple' },
        { label: 'Alertas globales', value: fmt.numero(Number(dashboardKpisRaw.productosBajoStock || 0) + Number(dashboardKpisRaw.productosSinStock || 0)), tone: 'gray' },
      ]);
      drawSectionTitle(doc, 'Productos más críticos', 'Los productos sin stock y con bajo stock se resaltan por color para identificarlos rápido.');
      drawTable(doc, [
        { header: 'SKU', width: 72 },
        { header: 'Producto', width: 205 },
        { header: 'Categoría', width: 104 },
        { header: 'Disponible', width: 60, align: 'right' },
        { header: 'Estado', width: 70, align: 'center' },
      ], criticos.map((item) => ({
        cells: [
          item.producto.sku,
          fmt.truncar(item.producto.nombre, 34),
          fmt.truncar(item.producto.categoria.nombre, 18),
          fmt.numero(item.disponible),
          item.estado,
        ],
        style: getInventoryRowStyle(item.estado),
      })));
      drawSectionTitle(doc, 'Detalle completo de inventario', 'Incluye precio, stock mínimo, disponible y estado por producto.');
      drawTable(doc, [
        { header: 'SKU', width: 58 },
        { header: 'Producto', width: 150 },
        { header: 'Categoría', width: 86 },
        { header: 'Precio', width: 62, align: 'right' },
        { header: 'Mín.', width: 35, align: 'right' },
        { header: 'Disp.', width: 45, align: 'right' },
        { header: 'Estado', width: 75, align: 'center' },
      ], analizados.map((item) => ({
        cells: [
          item.producto.sku,
          fmt.truncar(item.producto.nombre, 28),
          fmt.truncar(item.producto.categoria.nombre, 14),
          fmt.moneda(Number(item.producto.precio_venta)),
          fmt.numero(item.producto.stock_minimo),
          fmt.numero(item.disponible),
          item.estado,
        ],
        style: getInventoryRowStyle(item.estado),
      })));
      drawFooter(doc);
    });
  },

  async reporteClientes(): Promise<Buffer> {
    const [clientes, dashboardKpisRaw] = await Promise.all([
      prisma.cli_clientes.findMany({
        include: {
          usuario: {
            select: {
              nombre: true,
              apellido: true,
              email: true,
              created_at: true,
            },
          },
          ordenes: {
            orderBy: { fecha_orden: 'desc' },
            select: {
              total: true,
              fecha_orden: true,
            },
          },
        },
        orderBy: { created_at: 'desc' },
      }),
      dashboardService.getKPIs(),
    ]);

    const limiteNuevos = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
    const datos = clientes
      .map((cliente) => {
        const total = cliente.ordenes.reduce((sum, orden) => sum + Number(orden.total), 0);
        const ordenes = cliente.ordenes.length;
        return {
          nombre: `${cliente.usuario.nombre ?? ''} ${cliente.usuario.apellido ?? ''}`.trim() || 'Sin nombre',
          email: cliente.usuario.email,
          ordenes,
          total,
          ticket: ordenes > 0 ? total / ordenes : 0,
          desde: cliente.created_at,
        };
      })
      .sort((a, b) => b.total - a.total);

    const conOrdenes = datos.filter((cliente) => cliente.ordenes > 0).length;
    const nuevos30Dias = clientes.filter((cliente) => cliente.created_at >= limiteNuevos).length;
    const totalIngresos = datos.reduce((sum, cliente) => sum + cliente.total, 0);
    const topClientesChart = datos.slice(0, 6).map((cliente, index) => ({
      label: cliente.nombre,
      value: Math.round(cliente.total),
      color: ['#7c3aed', '#2563eb', '#0ea5e9', '#14b8a6', '#22c55e', '#f97316'][index % 6],
    }));

    return buildPDF(doc => {
      drawHeader(doc, 'REPORTE DE CLIENTES', 'Análisis comercial de clientes, compras y valor generado.');
      drawSectionTitle(doc, 'Indicadores de clientes', 'Vista general de adquisición y comportamiento de compra.');
      drawMetricCards(doc, [
        { label: 'Total clientes', value: fmt.numero(clientes.length), tone: 'blue' },
        { label: 'Con compras', value: fmt.numero(conOrdenes), tone: 'green' },
        { label: 'Sin compras', value: fmt.numero(clientes.length - conOrdenes), tone: 'yellow' },
        { label: 'Nuevos 30 días', value: fmt.numero(nuevos30Dias), tone: 'purple' },
        { label: 'Ingresos por clientes', value: fmt.moneda(totalIngresos), tone: 'green' },
        { label: 'Ventas globales', value: fmt.moneda(Number(dashboardKpisRaw.ventasTotales || 0)), tone: 'gray' },
      ]);
      drawHorizontalBarChart(doc, 'Top clientes por valor generado', topClientesChart, 'Ingresos por cliente');
      drawSectionTitle(doc, 'Clientes con mayor facturación', 'Listado ordenado por total gastado y ticket promedio.');
      drawTable(doc, [
        { header: 'Cliente', width: 120 },
        { header: 'Correo', width: 150 },
        { header: 'Órdenes', width: 45, align: 'right' },
        { header: 'Ticket', width: 70, align: 'right' },
        { header: 'Total', width: 70, align: 'right' },
        { header: 'Registro', width: 56, align: 'right' },
      ], datos.map((cliente) => [
        fmt.truncar(cliente.nombre, 22),
        fmt.truncar(cliente.email, 28),
        fmt.numero(cliente.ordenes),
        fmt.moneda(cliente.ticket),
        fmt.moneda(cliente.total),
        fmt.fecha(cliente.desde),
      ]));
      drawFooter(doc);
    });
  },

  async reporteOrden(ordenId: number): Promise<Buffer> {
    const orden = await prisma.ord_ordenes.findUnique({
      where: { id: ordenId },
      include: {
        estado: true,
        cliente: {
          include: {
            usuario: {
              select: {
                nombre: true,
                apellido: true,
                email: true,
                telefono: true,
              },
            },
          },
        },
        direccion_envio: true,
        metodo_envio: true,
        items: {
          include: {
            producto: {
              select: {
                nombre: true,
                sku: true,
              },
            },
          },
        },
        historial_estados: {
          orderBy: { created_at: 'asc' },
          include: {
            estado: true,
            usuario: {
              select: {
                nombre: true,
                apellido: true,
                email: true,
              },
            },
          },
        },
      },
    });

    if (!orden) {
      throw new AppError('Orden no encontrada', 404);
    }

    const clienteNombre = `${orden.cliente?.usuario?.nombre ?? ''} ${orden.cliente?.usuario?.apellido ?? ''}`.trim() || 'Sin nombre';

    return buildPDF((doc) => {
      drawHeader(doc, `ORDEN ${orden.codigo}`, 'Documento de detalle de orden');

      drawSectionTitle(doc, 'Resumen de la orden');
      drawMetricCards(doc, [
        { label: 'Codigo', value: orden.codigo, tone: 'blue' },
        { label: 'Estado', value: fmt.texto(orden.estado?.nombre, 'Sin estado'), tone: 'purple' },
        { label: 'Metodo pago', value: formatMetodoPago(orden.metodo_pago), tone: 'gray' },
        { label: 'Fecha', value: fmt.fechaHora(orden.fecha_orden), tone: 'green' },
      ], 2);

      drawSectionTitle(doc, 'Cliente y envio');
      drawTable(doc, [
        { header: 'Campo', width: 140 },
        { header: 'Valor', width: 350 },
      ], [
        ['Cliente', clienteNombre],
        ['Email', fmt.texto(orden.cliente?.usuario?.email, 'Sin email')],
        ['Telefono', fmt.texto(orden.cliente?.usuario?.telefono, 'Sin telefono')],
        ['Destinatario', fmt.texto(orden.direccion_envio?.nombre_completo, 'Sin nombre')],
        ['Direccion', `${fmt.texto(orden.direccion_envio?.direccion_linea1, '')}${orden.direccion_envio?.direccion_linea2 ? `, ${orden.direccion_envio.direccion_linea2}` : ''}`.trim() || 'Sin direccion'],
        ['Ubicacion', [orden.direccion_envio?.ciudad, orden.direccion_envio?.departamento, orden.direccion_envio?.codigo_postal].filter(Boolean).join(', ') || 'Sin ubicacion'],
        ['Telefono envio', fmt.texto(orden.direccion_envio?.telefono, 'No especificado')],
        ['Metodo envio', fmt.texto(orden.metodo_envio?.nombre, 'No especificado')],
      ]);

      drawSectionTitle(doc, 'Productos');
      drawTable(doc, [
        { header: 'SKU', width: 78 },
        { header: 'Producto', width: 220 },
        { header: 'Cant.', width: 50, align: 'right' },
        { header: 'Unitario', width: 90, align: 'right' },
        { header: 'Subtotal', width: 90, align: 'right' },
      ], orden.items.map((item) => [
        fmt.truncar(fmt.texto(item.producto?.sku), 14),
        fmt.truncar(fmt.texto(item.producto?.nombre), 36),
        fmt.numero(item.cantidad),
        fmt.moneda(Number(item.precio_unitario)),
        fmt.moneda(Number(item.precio_unitario) * item.cantidad),
      ]));

      drawSectionTitle(doc, 'Historial de estados');
      drawTable(doc, [
        { header: 'Fecha', width: 100 },
        { header: 'Estado', width: 90 },
        { header: 'Usuario', width: 140 },
        { header: 'Comentario', width: 198 },
      ], orden.historial_estados.map((evento) => [
        fmt.fechaHora(evento.created_at),
        fmt.texto(evento.estado?.nombre, 'Estado'),
        fmt.truncar(
          (`${evento.usuario?.nombre ?? ''} ${evento.usuario?.apellido ?? ''}`.trim()
            || evento.usuario?.email
            || 'Sistema'),
          24
        ),
        fmt.truncar(fmt.texto(evento.comentario, 'Sin comentario'), 44),
      ]));

      drawSectionTitle(doc, 'Totales');
      drawTable(doc, [
        { header: 'Concepto', width: 260 },
        { header: 'Monto', width: 230, align: 'right' },
      ], [
        ['Subtotal', fmt.moneda(Number(orden.subtotal))],
        ['Impuestos', fmt.moneda(Number(orden.impuestos))],
        ['Total', fmt.moneda(Number(orden.total))],
      ]);

      drawFooter(doc);
    });
  },
};
