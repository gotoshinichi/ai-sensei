import dissolving from '../../../../../content/courses/science-grade5/science-grade5-dissolving/v1/course.json';
import pendulum from '../../../../../content/courses/science-grade5/science-grade5-pendulum/v1/course.json';
import electromagnet from '../../../../../content/courses/science-grade5/science-grade5-electromagnet/v1/course.json';
export const scienceCourses = [dissolving, pendulum, electromagnet];
export type ScienceCourse = typeof dissolving;
export type ScienceUnit = ScienceCourse['units'][number];
export type ScienceQuestion = ScienceUnit['questions'][number];
export const scienceCourse = (slug: string) => scienceCourses.find(course => course.slug === slug);
// Rounded teaching models, not measured solubilities or lifting capacities.
export function dissolvedCapacity(material: string, water: number, temperature: number) {
  return (material === 'salt' ? (temperature === 20 ? 18 : 19) : (temperature === 20 ? 6 : 12)) * water / 50;
}
export const pendulumPeriod = (lengthCm: number) => 2 * Math.PI * Math.sqrt(lengthCm / 100 / 9.8);
