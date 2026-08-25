export const formatDate = (value) => {
    const date = new Date(value);

    if (isNaN(date.getTime())) return value;

    return date.toLocaleString("en-PH", {
        year: "numeric",
        month: "long",
        day: "2-digit",
        hour: "2-digit",
        minute: "2-digit",
    });
};

export const formatDateOnly = (value) => {
    if (!value) return '';
    const cleanStr = String(value).trim();
    if (cleanStr === '' || cleanStr === 'N/A' || cleanStr === 'No visit yet') return cleanStr;

    // Handle "August 5, 2026" or similar month name formats
    const monthNames = ["january", "february", "march", "april", "may", "june", "july", "august", "september", "october", "november", "december"];
    const shortMonthNames = ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"];
    
    // Check if it's already in a standard date-like format
    let date = new Date(value);
    
    // If Date constructor failed, try manual parsing of "August 5, 2026"
    if (isNaN(date.getTime())) {
        const parts = cleanStr.toLowerCase().replace(/,/g, '').split(/\s+/);
        if (parts.length === 3) {
            let m = monthNames.indexOf(parts[0]);
            if (m === -1) m = shortMonthNames.indexOf(parts[0]);
            
            const d = parseInt(parts[1], 10);
            const y = parseInt(parts[2], 10);
            if (m !== -1 && !isNaN(d) && !isNaN(y)) {
                return `${m + 1}-${d}-${y}`;
            }
        }
    }

    // Try parsing YYYY-MM-DD manually to prevent timezone offsets
    if (cleanStr.match(/^\d{4}-\d{2}-\d{2}$/)) {
        const [y, m, d] = cleanStr.split('-').map(num => parseInt(num, 10));
        return `${m}-${d}-${y}`;
    }

    if (isNaN(date.getTime())) {
        return value;
    }

    // Return in "M-D-YYYY" format, e.g., 8-5-2026
    const m = date.getMonth() + 1;
    const d = date.getDate();
    const y = date.getFullYear();
    return `${m}-${d}-${y}`;
};

export const formatTimeOnly = (value) => {
    const date = new Date(value);

    if (isNaN(date.getTime())) return value;

    return date.toLocaleString("en-PH", {
        hour: "2-digit",
        minute: "2-digit",
    });
};
