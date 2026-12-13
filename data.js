// Sample data. Replace with server data (for EJS: pass these objects from your route).
const SECTIONS = [
  {id:'home', label:'Home', icon:'home', pages:[]},
  {id:'learn', label:'Learn', icon:'book', pages:[['material','Material'],['shorts','Shorts'],['tutorials','Tutorials'],['ai','AI Playground']]},
  {id:'assess', label:'Assess', icon:'check', pages:[['assignments','Assignments'],['quizzes','Quizzes'],['coding','Coding'],['forms','Forms']]},
  {id:'community', label:'Community', icon:'users', pages:[['forum','Forum'],['feedback','Anonymous feedback'],['people','People']]},
  {id:'progress', label:'Progress', icon:'chart', pages:[['grades','Grades'],['attendance','Attendance'],['leaderboard','Leaderboard']]}
];
// "due" = days from today, so deadlines never look stale in a demo.
const TASKS = [
  {id:'a1', type:'assignments', title:'Two-port parameter problems', due:1, info:'10 marks'},
  {id:'q1', type:'quizzes', title:'Quiz 3: Network theorems', due:2, info:'15 min, 10 questions'},
  {id:'c1', type:'coding', title:'Solve a 2x2 matrix in C++', due:4, info:'Easy'},
  {id:'f1', type:'forms', title:'Lab group preference', due:5, info:'2 fields'},
  {id:'a2', type:'assignments', title:'RLC transient worksheet', due:6, info:'20 marks'}
];
const FILES = [
  {name:'Two-Port Networks 30 9 26.pptx', kind:'PPT', meta:'Slides, 12 MB'},
  {name:'Network theorems notes.pdf', kind:'PDF', meta:'Notes, 2.1 MB'},
  {name:'Resonance formula sheet.pdf', kind:'PDF', meta:'Reference, 420 KB'},
  {name:'AC circuit analysis.pptx', kind:'PPT', meta:'Slides, 8 MB'},
  {name:'Lab manual.pdf', kind:'PDF', meta:'Manual, 3.4 MB'},
  {name:'Previous year questions.pdf', kind:'PDF', meta:'Practice, 1.2 MB'}
];
const POSTS = [
  {id:1, who:'Dr Harimurugan', when:'4 months ago', text:'Test to check the email notification', pinned:true, announce:true, likes:0, comments:[]},
  {id:2, who:'Mudit Golchha', when:'2 months ago', text:'Hello students this is todays class notes please go through them', file:0, likes:3, comments:[]}
];
const PEOPLE = [['Dr Harimurugan','Instructor'],['Mudit Golchha','Member'],['Aanya Sharma','Student'],['Kabir Mehta','Student'],['Sara Thomas','Student'],['Rohan Das','Student']];
const NOTES = [
  {title:'Quiz 3 opens soon', text:'Network theorems', go:'assess/quizzes', unread:true},
  {title:'Assignment due tomorrow', text:'Two-port parameter problems', go:'assess/assignments', unread:true},
  {title:'New material added', text:'Two-Port Networks slides', go:'learn/material', unread:false}
];
