// Illustrative questions, NOT the actual Final/Midterm. Source labels exercise filtering.
export const questions = [
  {id:"demo-q1",chapterId:"lecture-1-notes",source:"Final",question:"Which statement best describes software architecture?",options:[
    {id:"a",text:"Fundamental structures and relationships of a system.",correct:true,explanation:"Architecture addresses important structures and their relationships."},
    {id:"b",text:"Only the programming language of a system.",correct:false,explanation:"Programming language is only one possible technology decision."},
    {id:"c",text:"A list of every variable name.",correct:false,explanation:"Variable names are implementation details."},
    {id:"d",text:"The final user interface alone.",correct:false,explanation:"Architecture is broader than the interface."}],explanation:"Look for system-level structures and decisions."},
  {id:"demo-q2",chapterId:"lecture-1-notes",source:"Midterm",question:"Which decisions may be architectural?",options:[
    {id:"a",text:"Defining major components and their relationships.",correct:true,explanation:"Major components define the structure."},
    {id:"b",text:"Choosing an architectural style.",correct:true,explanation:"The style shapes the overall organization."},
    {id:"c",text:"Renaming a local temporary variable.",correct:false,explanation:"This usually affects only a small implementation detail."}],explanation:"Select all decisions with meaningful system-wide impact."},
  {id:"demo-q3",chapterId:"lecture-1-notes",source:"Mock",question:"Why document a major architectural decision?",options:[
    {id:"a",text:"To record rationale and trade-offs.",correct:true,explanation:"Documentation explains why the choice was made."},
    {id:"b",text:"To guarantee every future change is impossible.",correct:false,explanation:"Decisions can be revisited."},
    {id:"c",text:"To eliminate the need for implementation.",correct:false,explanation:"Implementation is still necessary."}],explanation:"Architectural documentation records reasoning and context."},
  {id:"demo-q4",chapterId:"lecture-2-notes",source:"Final",question:"Which are quality attributes?",options:[
    {id:"a",text:"Performance.",correct:true,explanation:"Performance is a quality of system behavior."},
    {id:"b",text:"Availability.",correct:true,explanation:"Availability evaluates readiness for use."},
    {id:"c",text:"The ability to submit an order.",correct:false,explanation:"This is a functional capability."},
    {id:"d",text:"Modifiability.",correct:true,explanation:"Modifiability concerns ease of change."}],explanation:"Distinguish the system's functions from the quality of its behavior."},
  {id:"demo-q5",chapterId:"lecture-2-notes",source:"Midterm",question:"A requirement states that a response must arrive within two seconds. Which attribute is most directly involved?",options:[
    {id:"a",text:"Performance.",correct:true,explanation:"Response time is a performance measure."},
    {id:"b",text:"Availability.",correct:false,explanation:"Availability concerns operational readiness."},
    {id:"c",text:"Modifiability.",correct:false,explanation:"Modifiability concerns ease of change."}],explanation:"Timing constraints are related to performance."},
  {id:"demo-q6",chapterId:"lecture-2-notes",source:"Custom",question:"Which statement is a functional requirement?",options:[
    {id:"a",text:"The student can submit an exam.",correct:true,explanation:"This specifies a capability."},
    {id:"b",text:"The system has 99.9% availability.",correct:false,explanation:"This measures a quality attribute."},
    {id:"c",text:"The homepage responds within 500 ms.",correct:false,explanation:"This constrains performance."}],explanation:"Functional requirements describe what the system does."}
];
