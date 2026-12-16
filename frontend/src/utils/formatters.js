export const ATTENDANCE_THRESHOLD = 75;

export const getTodayIsoDate = () => new Date().toISOString().split('T')[0];

export const formatDate = (value) => {
    if (!value) return 'N/A';
    return new Date(value).toLocaleDateString();
};

export const exportRecordsToCsv = (rows, filename) => {
    if (!Array.isArray(rows) || rows.length === 0) return false;

    const headers = Object.keys(rows[0]).join(',');
    const body = rows
        .map((row) =>
            Object.values(row)
                .map((val) => (typeof val === 'string' ? `"${val.replace(/"/g, '""')}"` : val))
                .join(',')
        )
        .join('\n');

    const csvContent = `data:text/csv;charset=utf-8,${headers}\n${body}`;
    const link = document.createElement('a');
    link.setAttribute('href', encodeURI(csvContent));
    link.setAttribute('download', filename);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    return true;
};
