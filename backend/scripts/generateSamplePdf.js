import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import PDFDocument from 'pdfkit';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const outputDir = path.resolve(__dirname, '..', '..', 'sample-data');
const outputPath = path.join(outputDir, 'akhil_sharma_sample_resume.pdf');

fs.mkdirSync(outputDir, { recursive: true });

const doc = new PDFDocument({ margin: 46, size: 'LETTER' });
const stream = fs.createWriteStream(outputPath);
doc.pipe(stream);

const sectionHeading = (title) => {
  doc.moveDown(0.55);
  doc.font('Helvetica-Bold').fontSize(11).fillColor('#1e293b').text(title.toUpperCase());
  doc
    .moveTo(46, doc.y + 2)
    .lineTo(566, doc.y + 2)
    .strokeColor('#cbd5e1')
    .lineWidth(0.8)
    .stroke();
  doc.moveDown(0.35);
};

// Header
doc.font('Helvetica-Bold').fontSize(20).fillColor('#0f172a').text('Akhil Sharma');
doc.font('Helvetica').fontSize(11.5).fillColor('#4f46e5').text('Full Stack Software Engineer');
doc
  .fontSize(8.5)
  .fillColor('#475569')
  .text(
    'Bengaluru, India | akhil.sharma@example.com | +91 98765 43210 | github.com/akhilsharma-dev | linkedin.com/in/akhilsharma-dev | https://akhilsharma.dev'
  );

// Summary
sectionHeading('Summary');
doc
  .font('Helvetica')
  .fontSize(9.8)
  .fillColor('#1e293b')
  .text(
    'Full Stack Software Engineer with 3+ years of experience building scalable web applications, RESTful APIs, and cloud-native developer tools using TypeScript, React, Node.js, and PostgreSQL. Passionate about clean architecture, developer experience, and AI-assisted workflows.'
  );

// Experience
sectionHeading('Experience');
doc.font('Helvetica-Bold').fontSize(10.2).fillColor('#0f172a').text('Software Engineer | CloudPulse Labs   Jan 2023 - Present');
doc
  .font('Helvetica')
  .fontSize(9.5)
  .fillColor('#334155')
  .text('- Architected a real-time telemetry dashboard in React and TypeScript serving 25,000+ daily active engineers.')
  .text('- Designed high-throughput Node.js and PostgreSQL ingestion pipelines, cutting API p95 latency by 38%.')
  .text('- Implemented automated CI/CD checks and Dockerized microservices on AWS ECS with zero-downtime deploys.');

doc.moveDown(0.35);
doc.font('Helvetica-Bold').fontSize(10.2).fillColor('#0f172a').text('Frontend Developer Intern | PixelForge Studio   May 2022 - Dec 2022');
doc
  .font('Helvetica')
  .fontSize(9.5)
  .fillColor('#334155')
  .text('- Built an accessible component library using React, Tailwind CSS, and Radix UI primitives across 4 client portals.')
  .text('- Improved Lighthouse performance scores from 72 to 96 through code splitting and asset optimization.');

// Projects
sectionHeading('Projects');
doc.font('Helvetica-Bold').fontSize(10.2).fillColor('#0f172a').text('DevBoard AI | React, Node.js, PostgreSQL, Gemini API');
doc
  .font('Helvetica')
  .fontSize(9.5)
  .fillColor('#334155')
  .text('- Built an AI-powered sprint retrospective tool that summarizes GitHub pull requests and Jira tickets into actionable insights.')
  .text('- https://github.com/akhilsharma-dev/devboard-ai | https://devboard.akhilsharma.dev');

doc.moveDown(0.3);
doc.font('Helvetica-Bold').fontSize(10.2).fillColor('#0f172a').text('QueryCraft | TypeScript, Express, Redis, Docker');
doc
  .font('Helvetica')
  .fontSize(9.5)
  .fillColor('#334155')
  .text('- Created a lightweight SQL query profiler and index advisor with interactive execution plan visualization.')
  .text('- https://github.com/akhilsharma-dev/querycraft');

// Skills
sectionHeading('Skills');
doc
  .font('Helvetica')
  .fontSize(9.5)
  .fillColor('#334155')
  .text('Languages: TypeScript, JavaScript, Python, SQL, HTML/CSS')
  .text('Frameworks & Libraries: React, Next.js, Node.js, Express, Tailwind CSS')
  .text('Cloud & Databases: PostgreSQL, MongoDB, Redis, Docker, AWS (ECS, S3), GitHub Actions');

// Education
sectionHeading('Education');
doc.font('Helvetica-Bold').fontSize(10).fillColor('#0f172a').text('B.Tech in Computer Science | National Institute of Technology   2018 - 2022');
doc.font('Helvetica').fontSize(9.5).fillColor('#334155').text('CGPA: 8.92 / 10.0');

// Certifications & Achievements
sectionHeading('Certifications & Achievements');
doc
  .font('Helvetica')
  .fontSize(9.5)
  .fillColor('#334155')
  .text('- AWS Certified Developer - Associate | Amazon Web Services (2024)')
  .text('- 1st Place Winner, CloudNative India Hackathon | Bengaluru Tech Summit (2023)');

doc.end();

stream.on('finish', () => {
  console.log(`Generated sample resume PDF at: ${outputPath}`);
});
