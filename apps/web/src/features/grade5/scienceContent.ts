import germination from '../../../../../content/courses/science-grade5/science-grade5-germination/v1/course.json';
import flowers from '../../../../../content/courses/science-grade5/science-grade5-flowers/v1/course.json';
import fish from '../../../../../content/courses/science-grade5/science-grade5-fish/v1/course.json';
import human_birth from '../../../../../content/courses/science-grade5/science-grade5-human-birth/v1/course.json';
import running_water from '../../../../../content/courses/science-grade5/science-grade5-running-water/v1/course.json';
import weather from '../../../../../content/courses/science-grade5/science-grade5-weather/v1/course.json';
import typhoon from '../../../../../content/courses/science-grade5/science-grade5-typhoon/v1/course.json';
import dissolving from '../../../../../content/courses/science-grade5/science-grade5-dissolving/v1/course.json';
import pendulum from '../../../../../content/courses/science-grade5/science-grade5-pendulum/v1/course.json';
import electromagnet from '../../../../../content/courses/science-grade5/science-grade5-electromagnet/v1/course.json';
export const scienceCourses: ScienceCourse[] = [dissolving, pendulum, electromagnet, germination, flowers, fish, human_birth, running_water, weather, typhoon];
export type ScienceQuestion={id:string;prompt:string;choices:string[];answer:number;explanation:string};
export type ScienceUnit={id:string;title:string;goal:string;text:string[];activity:string;furtherReading:{title:string;sections:{title:string;text:string;conclusion?:string}[];reflection:string};questions:ScienceQuestion[];writingTasks:{id:string;title:string;prompt:string}[];visual?:{options:{label:string;detail:string}[]}};
export type ScienceCourse={id:string;version:string;grade:number;subject:string;topic:string;slug:string;title:string;domain:string;standards:string[];goal:string;prerequisites:string;safety:string;introduction:{question:string;message:string};units:ScienceUnit[];lessonFormat:string[];sources:{title:string;url:string}[]};
export const scienceCourse = (slug: string) => scienceCourses.find(course => course.slug === slug);
// Rounded teaching models, not measured solubilities or lifting capacities.
export function dissolvedCapacity(material: string, water: number, temperature: number) {
  return (material === 'salt' ? (temperature === 20 ? 18 : 19) : (temperature === 20 ? 6 : 12)) * water / 50;
}
export const pendulumPeriod = (lengthCm: number) => 2 * Math.PI * Math.sqrt(lengthCm / 100 / 9.8);
