import pdfmake from 'pdfmake';
import Conversion from '../../models/Conversion.js';
import { dayRange } from '../../utils/date.js';

const fonts = {
  Roboto: {
    normal: 'node_modules/pdfmake/build/vfs_fonts.js', // placeholder, we will use built-in vfs
    bold: 'node_modules/pdfmake/build/vfs_fonts.js',
    italics: 'node_modules/pdfmake/build/vfs_fonts.js',
    bolditalics: 'node_modules/pdfmake/build/vfs_fonts.js'
  }
};

export default function registerReportService(app) {
  const basePath = '/report';

  app.get(basePath, async (req, res, next) => {
    try {
      const { date } = req.query;
      const { start, end } = dayRange(date);

      const docs = await Conversion.aggregate([
        { $match: { createdAt: { $gte: start, $lte: end } } },
        { $group: {
          _id: { from: '$from', to: '$to' },
          count: { $sum: 1 },
          totalAmount: { $sum: '$amount' },
          totalResult: { $sum: '$result' },
          avgRate: { $avg: '$rate' }
        }},
        { $sort: { '_id.from': 1, '_id.to': 1 } }
      ]);

      const rows = [['From', 'To', 'Count', 'Total Amount', 'Total Result', 'Avg Rate']].concat(
        docs.map(d => [
          d._id.from, d._id.to, String(d.count),
          String(Number(d.totalAmount.toFixed(8))),
          String(Number(d.totalResult.toFixed(8))),
          String(Number(d.avgRate.toFixed(8)))
        ])
      );

      const { pdfMake } = await import('pdfmake/build/pdfmake.js');
      const { vfs } = await import('pdfmake/build/vfs_fonts.js');
      pdfMake.vfs = vfs;

      const docDefinition = {
        content: [
          { text: 'Daily Conversion Summary', style: 'header' },
          { text: `Date: ${start.toISOString().slice(0,10)}`, margin: [0, 0, 0, 10] },
          { table: { headerRows: 1, widths: ['*','*','auto','auto','auto','auto'], body: rows } }
        ],
        styles: { header: { fontSize: 18, bold: true } },
        defaultStyle: { fontSize: 10 }
      };

      const pdfDocGenerator = pdfMake.createPdf(docDefinition);
      pdfDocGenerator.getBuffer((buffer) => {
        res.setHeader('Content-Type', 'application/pdf');
        res.setHeader('Content-Disposition', 'inline; filename="daily-summary.pdf"');
        res.send(Buffer.from(buffer));
      });
    } catch (err) { next(err); }
  });
}
