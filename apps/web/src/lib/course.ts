import course from '../../../../content/courses/math-statistics-upper-elementary/v1/course.json';
type Reading = {steps:string[];formulas:{label:string;expression:string;example:string;note:string}[];takeaway:string};
export const units: ((typeof course.units)[number] & {reading?:Reading})[] = course.units;
