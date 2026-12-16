const ReportModel = require('../models/reportModel');

const getStudentWise = (query) => ReportModel.getStudentWiseReport(query);
const getSubjectWise = (query) => ReportModel.getSubjectWiseReport(query);
const getClassWise = (query) => ReportModel.getClassWiseReport(query);
const getDateWise = (query) => ReportModel.getDateWiseReport(query);
const getMonthly = (query) => ReportModel.getMonthlyReport(query);

const getLowAttendance = (query) => {
    const parsed = parseFloat(query.threshold);
    const threshold = Number.isFinite(parsed) ? parsed : 75;
    return ReportModel.getLowAttendanceReport(query, threshold);
};

module.exports = {
    getStudentWise,
    getSubjectWise,
    getClassWise,
    getDateWise,
    getMonthly,
    getLowAttendance
};
