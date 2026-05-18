# Statement Convert

A startup application for converting financial statements and transaction data between different formats and systems. Perfect for automating financial data processing and integration.

## Overview

Statement Convert is a utility application designed to:
- Convert financial statements between multiple formats
- Parse and validate transaction data
- Transform data for different accounting systems
- Generate standardized financial reports
- Automate data migration tasks
- Support bulk processing

## Features

✅ **Multiple Format Support** - CSV, Excel, PDF, JSON, XML
✅ **Format Conversion** - Convert between different statement formats
✅ **Transaction Processing** - Parse and normalize transaction records
✅ **Data Validation** - Verify data integrity
✅ **Batch Processing** - Handle multiple files
✅ **Template System** - Pre-configured conversion templates
✅ **Error Handling** - Detailed error reporting
✅ **Audit Trail** - Track conversion history
✅ **RESTful API** - Integration ready

## Supported Formats

### Input Formats
- CSV (Comma-separated values)
- Excel (.xlsx, .xls)
- PDF (Scanned and searchable)
- JSON
- XML
- OFX (Open Financial Exchange)

### Output Formats
- CSV
- Excel with formatting
- JSON
- XML
- PDF reports
- QuickBooks format
- Xero format

## Technology Stack

| Component | Technology |
|-----------|-----------|
| **Frontend** | TypeScript, React |
| **Backend** | Node.js, Express |
| **Database** | PostgreSQL |
| **File Processing** | xlsx, pdf-parse, csv-parser |
| **API** | RESTful with validation |
| **Deployment** | Docker, Vercel |

## Getting Started

### Prerequisites

```bash
Node.js 14.0+
npm or yarn
```

### Installation

```bash
# Clone repository
git clone https://github.com/MuhammadSaeedAnwar/StatementConvert.git
cd StatementConvert

# Install dependencies
npm install

# Setup environment variables
cp .env.example .env
# Edit .env with your configuration
```

### Running the Application

```bash
# Development mode
npm run dev

# Production build
npm run build
npm start

# Run tests
npm test
```

## Project Structure

```
StatementConvert/
├── src/
│   ├── components/              # React components
│   │   ├── FileUpload.tsx      # Upload interface
│   │   ├── FormatSelector.tsx  # Format selection
│   │   └── ResultViewer.tsx    # Result display
│   ├── services/
│   │   ├── converters/         # Conversion logic
│   │   ├── validators/         # Validation rules
│   │   └── formatters/         # Output formatting
│   ├── api/
│   │   ├── routes/             # API endpoints
│   │   ├── middleware/         # Auth, validation
│   │   └── controllers/        # Business logic
│   ├── utils/
│   │   ├── parsers/            # File parsers
│   │   ├── helpers/            # Utility functions
│   │   └── constants/          # Configuration
│   └── pages/
│       ├── index.tsx           # Home page
│       ├── dashboard.tsx       # Dashboard
│       └── api.tsx             # API documentation
├── public/
├── tests/
├── .env.example
├── package.json
└── README.md
```

## Usage Examples

### Basic File Upload & Conversion

```typescript
import { StatementConverter } from './services/converters';

const converter = new StatementConverter();

// Convert CSV to Excel
const result = await converter.convert({
    inputFile: 'bank_statement.csv',
    inputFormat: 'csv',
    outputFormat: 'xlsx'
});

console.log('Converted file:', result.outputFile);
```

### API Usage

```bash
# Upload and convert file
curl -X POST http://localhost:3000/api/convert \
  -F "file=@statement.csv" \
  -F "inputFormat=csv" \
  -F "outputFormat=json"

# Response
{
    "success": true,
    "outputFile": "converted_statement.json",
    "conversionId": "conv_12345",
    "timestamp": "2026-05-18T10:30:00Z"
}
```

### Bulk Processing

```typescript
const batchConverter = new BatchConverter();

const results = await batchConverter.convertDirectory({
    inputDir: './statements',
    inputFormat: 'csv',
    outputFormat: 'xlsx',
    pattern: '*.csv'
});

results.forEach(result => {
    console.log(`Converted: ${result.file} - Status: ${result.status}`);
});
```

## Data Mapping Configuration

### Define Custom Mapping

```json
{
    "mapping": {
        "date": "transaction_date",
        "amount": "transaction_amount",
        "description": "transaction_desc",
        "accountId": "account_number",
        "type": "transaction_type",
        "reference": "reference_id"
    },
    "dateFormat": "YYYY-MM-DD",
    "delimiter": ","
}
```

### Apply Mapping

```typescript
const converter = new CSVtoJSONConverter();
const result = await converter.convert(inputFile, mapping);
```

## Template System

### Pre-built Templates

- **Bank Statements** - Standard bank export format
- **Credit Card** - Credit card transactions
- **Payroll** - Employee payroll records
- **Accounts Receivable** - Customer invoices
- **Accounts Payable** - Vendor invoices
- **QuickBooks** - QB import format
- **Xero** - Xero accounting format

### Use Template

```typescript
const converter = new TemplateConverter();
const result = await converter.convertWithTemplate(
    inputFile,
    'bank_statement_template'
);
```

## Validation Rules

### Data Validation

```typescript
const validator = new StatementValidator();

const errors = validator.validate(data, {
    required: ['date', 'amount', 'description'],
    dateFormat: 'YYYY-MM-DD',
    amountRange: { min: -999999.99, max: 999999.99 },
    allowedTypes: ['debit', 'credit']
});

if (errors.length > 0) {
    console.log('Validation errors:', errors);
}
```

## API Documentation

### Endpoints

#### POST /api/convert
Convert a single file

**Request:**
```bash
Content-Type: multipart/form-data

- file: Binary file
- inputFormat: string (csv|json|xlsx|pdf)
- outputFormat: string (csv|json|xlsx)
- template: string (optional)
```

**Response:**
```json
{
    "success": true,
    "conversionId": "conv_xxx",
    "outputFile": "data:application/octet-stream;base64,...",
    "fileName": "converted_file.xlsx",
    "processingTime": "1.23s",
    "rowsProcessed": 150,
    "errors": []
}
```

#### POST /api/batch-convert
Batch process multiple files

**Request:**
```json
{
    "files": ["file1.csv", "file2.csv"],
    "inputFormat": "csv",
    "outputFormat": "xlsx",
    "template": "standard"
}
```

#### GET /api/conversion/:id
Get conversion status and result

**Response:**
```json
{
    "conversionId": "conv_xxx",
    "status": "completed",
    "progress": 100,
    "inputFile": "statement.csv",
    "outputFile": "statement.xlsx",
    "createdAt": "2026-05-18T10:00:00Z",
    "completedAt": "2026-05-18T10:01:30Z"
}
```

#### GET /api/templates
List available templates

**Response:**
```json
{
    "templates": [
        {
            "id": "bank_statement",
            "name": "Bank Statement",
            "inputFormat": "csv",
            "outputFormat": "json",
            "fields": {...}
        }
    ]
}
```

## Error Handling

### Common Errors

| Error | Cause | Solution |
|-------|-------|----------|
| `INVALID_FORMAT` | Unsupported format | Use supported format |
| `PARSING_ERROR` | Corrupted file | Verify file integrity |
| `VALIDATION_ERROR` | Data validation failed | Check data format |
| `FILE_SIZE_EXCEEDED` | File too large | Reduce file size |
| `ENCODING_ERROR` | Wrong file encoding | Use UTF-8 encoding |

## Performance Optimization

### Large File Processing

```typescript
const converter = new StreamingConverter();

// Process large files in chunks
converter.on('progress', (progress) => {
    console.log(`Processed: ${progress.rowsProcessed}/${progress.totalRows}`);
});

const result = await converter.convertStream(
    inputStream,
    outputStream,
    { chunkSize: 10000 }
);
```

### Caching

```typescript
const cachedConverter = new CachedConverter();

// Enable caching for template conversions
cachedConverter.enableCache({
    ttl: 3600, // 1 hour
    maxSize: 1000 // Max cached items
});
```

## Testing

```bash
# Run all tests
npm test

# Run specific test file
npm test -- statement.test.ts

# Run with coverage
npm run test:coverage

# Watch mode
npm test -- --watch
```

## Deployment

### Docker

```bash
# Build Docker image
docker build -t statement-convert .

# Run container
docker run -p 3000:3000 statement-convert

# Docker Compose
docker-compose up
```

### Environment Variables

```env
PORT=3000
NODE_ENV=production
DATABASE_URL=postgresql://user:pass@localhost/db
API_KEY=your_api_key
MAX_FILE_SIZE=50000000
CACHE_ENABLED=true
LOG_LEVEL=info
```

## Security

- ✅ Input validation and sanitization
- ✅ File type verification
- ✅ Size limits on uploads
- ✅ HTTPS enforcement
- ✅ API key authentication
- ✅ Rate limiting
- ✅ CORS configuration
- ✅ Secure file deletion

## Troubleshooting

### File Not Converting
- Check file format is supported
- Verify file isn't corrupted
- Check file encoding (use UTF-8)
- Review error messages

### Performance Issues
- Process large files in batches
- Enable compression
- Use streaming for big files
- Check system resources

### Memory Issues
- Reduce chunk size
- Enable streaming mode
- Process files sequentially
- Clean up temporary files

## Best Practices

- ✅ Always validate input files
- ✅ Keep templates updated
- ✅ Monitor conversion logs
- ✅ Test templates before production
- ✅ Backup original files
- ✅ Use batch processing for efficiency
- ✅ Implement error notifications

## Contributing

1. Fork repository
2. Create feature branch
3. Add tests for new features
4. Commit changes
5. Push and create Pull Request

## Resources

- [API Documentation](./docs/api.md)
- [Template Guide](./docs/templates.md)
- [Configuration](./docs/config.md)

## License

MIT License - See LICENSE file

## Author

**Muhammad Saeed Anwar**
- GitHub: [@MuhammadSaeedAnwar](https://github.com/MuhammadSaeedAnwar)
- Email: malik.saed555@gmail.com

---

**Status**: Active  
**Last Updated**: 2026  
**Version**: 1.0.0  
**License**: MIT
