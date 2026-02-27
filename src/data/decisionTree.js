// ============================================
// DECISION TREE ENGINE — Scalable Role Assessment
// Add new roles by appending to DECISION_TREE
// ============================================

export const DECISION_TREE = {
  // ─── DEVELOPER ───
  developer: {
    subGoals: {
      job_prep: {
        label: 'Job Prep / Placement', icon: 'Briefcase',
        tracks: {
          dsa_interviews: {
            label: 'DSA + Interviews',
            schedule: [
              { time: '7:00-8:00', label: 'Exercise', category: 'health', duration: 60 },
              { time: '8:00-10:30', label: 'DSA Practice (Leetcode)', category: 'dsa', duration: 150 },
              { time: '11:00-1:00', label: 'System Design Study', category: 'cs', duration: 120 },
              { time: '2:00-4:00', label: 'Mock Interviews / Behavioral', category: 'interview', duration: 120 },
              { time: '4:30-6:30', label: 'CS Fundamentals (OS/DB/Networks)', category: 'cs', duration: 120 },
              { time: '8:00-9:30', label: 'Revision + Weak Topics', category: 'review', duration: 90 },
            ],
            checklist: [
              { id: 'dsa', label: 'Solve 3+ DSA Problems', category: 'dsa' },
              { id: 'cs', label: 'CS Fundamentals (1hr+)', category: 'cs' },
              { id: 'mock', label: 'Mock Interview / Practice', category: 'interview' },
              { id: 'revise', label: 'Revise Notes', category: 'review' },
              { id: 'exercise', label: 'Exercise', category: 'health' },
              { id: 'review', label: 'Daily Review', category: 'review' },
            ],
            milestones: [
              { day: 15, label: 'Arrays, Strings, Hash Maps mastered' },
              { day: 30, label: 'Trees, Graphs, DP basics done' },
              { day: 60, label: '200+ problems solved, system design basics' },
              { day: 90, label: 'Interview ready — 300+ problems, mock interviews done' },
            ],
            resources: [
              { type: 'book', title: 'Cracking the Coding Interview' },
              { type: 'website', title: 'NeetCode 150', url: 'https://neetcode.io' },
              { type: 'website', title: 'LeetCode', url: 'https://leetcode.com' },
              { type: 'youtube', title: 'NeetCode', url: 'https://youtube.com/@NeetCode' },
            ],
          },
          system_design: {
            label: 'System Design Focus',
            schedule: [
              { time: '7:00-8:00', label: 'Exercise', category: 'health', duration: 60 },
              { time: '8:00-11:00', label: 'System Design Deep Dive', category: 'cs', duration: 180 },
              { time: '11:30-1:00', label: 'Read Engineering Blogs', category: 'reading', duration: 90 },
              { time: '2:00-4:00', label: 'Build Distributed System Projects', category: 'project', duration: 120 },
              { time: '4:30-6:00', label: 'DSA Maintenance (1-2 problems)', category: 'dsa', duration: 90 },
              { time: '8:00-9:00', label: 'Revision', category: 'review', duration: 60 },
            ],
            checklist: [
              { id: 'sd', label: 'System Design Study (2hr+)', category: 'cs' },
              { id: 'blog', label: 'Read Engineering Blog', category: 'reading' },
              { id: 'build', label: 'Build / Code Project', category: 'project' },
              { id: 'dsa', label: 'DSA Practice (1-2)', category: 'dsa' },
              { id: 'exercise', label: 'Exercise', category: 'health' },
              { id: 'review', label: 'Daily Review', category: 'review' },
            ],
            milestones: [
              { day: 30, label: 'Core concepts: Load Balancing, Caching, DB Sharding' },
              { day: 60, label: '10+ system designs practiced' },
              { day: 90, label: 'Senior-level system design interview ready' },
            ],
            resources: [
              { type: 'book', title: 'Designing Data-Intensive Applications' },
              { type: 'website', title: 'System Design Primer', url: 'https://github.com/donnemartin/system-design-primer' },
              { type: 'youtube', title: 'Gaurav Sen', url: 'https://youtube.com/@gaborsen' },
            ],
          },
          fullstack_projects: {
            label: 'Full-Stack Projects',
            schedule: [
              { time: '7:00-8:00', label: 'Exercise', category: 'health', duration: 60 },
              { time: '8:00-12:00', label: 'Build Project — Deep Work', category: 'project', duration: 240 },
              { time: '1:00-2:30', label: 'Learn New Tech / Framework', category: 'learning', duration: 90 },
              { time: '3:00-5:00', label: 'Continue Building / Debug', category: 'project', duration: 120 },
              { time: '5:30-6:30', label: 'DSA (1-2 problems)', category: 'dsa', duration: 60 },
              { time: '8:00-9:00', label: 'Technical Reading / Blog', category: 'reading', duration: 60 },
            ],
            checklist: [
              { id: 'build', label: 'Build / Ship Code (3hr+)', category: 'project' },
              { id: 'learn', label: 'Learn New Tech', category: 'learning' },
              { id: 'dsa', label: 'DSA Practice', category: 'dsa' },
              { id: 'read', label: 'Technical Reading', category: 'reading' },
              { id: 'exercise', label: 'Exercise', category: 'health' },
              { id: 'review', label: 'Daily Review', category: 'review' },
            ],
            milestones: [
              { day: 30, label: 'Project 1 MVP shipped' },
              { day: 60, label: 'Project 2 started, Portfolio live' },
              { day: 90, label: '3 projects complete, GitHub polished' },
            ],
            resources: [
              { type: 'website', title: 'Frontend Mentor', url: 'https://frontendmentor.io' },
              { type: 'youtube', title: 'Fireship', url: 'https://youtube.com/@Fireship' },
            ],
          },
        },
      },
      skill_up: {
        label: 'Skill Up / Learn Stack', icon: 'BookOpen',
        tracks: {
          new_language: {
            label: 'Learn New Language/Framework',
            schedule: [
              { time: '8:00-11:00', label: 'Structured Course / Tutorial', category: 'learning', duration: 180 },
              { time: '11:30-1:00', label: 'Practice Exercises', category: 'practice', duration: 90 },
              { time: '2:00-5:00', label: 'Build Mini Projects', category: 'project', duration: 180 },
              { time: '8:00-9:00', label: 'Read Docs / Blog', category: 'reading', duration: 60 },
            ],
            checklist: [
              { id: 'course', label: 'Course / Tutorial (2hr+)', category: 'learning' },
              { id: 'practice', label: 'Coding Exercises', category: 'practice' },
              { id: 'build', label: 'Mini Project Work', category: 'project' },
              { id: 'docs', label: 'Read Official Docs', category: 'reading' },
              { id: 'exercise', label: 'Exercise', category: 'health' },
            ],
            milestones: [
              { day: 15, label: 'Basics mastered, first mini project' },
              { day: 30, label: 'Intermediate concepts, 3 projects' },
              { day: 60, label: 'Advanced patterns, production-level code' },
            ],
            resources: [
              { type: 'website', title: 'freeCodeCamp', url: 'https://freecodecamp.org' },
              { type: 'website', title: 'Exercism', url: 'https://exercism.org' },
            ],
          },
          open_source: {
            label: 'Open Source Contributions',
            schedule: [
              { time: '8:00-10:00', label: 'Explore & Understand Codebases', category: 'learning', duration: 120 },
              { time: '10:30-1:00', label: 'Work on Issues / PRs', category: 'project', duration: 150 },
              { time: '2:00-4:00', label: 'Code Review / Community', category: 'work', duration: 120 },
              { time: '4:30-6:00', label: 'Document / Blog About Work', category: 'writing', duration: 90 },
            ],
            checklist: [
              { id: 'contribute', label: 'Work on Open Source PR', category: 'project' },
              { id: 'review', label: 'Review Others Code', category: 'work' },
              { id: 'learn', label: 'Study Codebase Patterns', category: 'learning' },
              { id: 'blog', label: 'Write / Document', category: 'writing' },
              { id: 'exercise', label: 'Exercise', category: 'health' },
            ],
            milestones: [
              { day: 15, label: 'First PR merged' },
              { day: 30, label: '5+ contributions, 1 regular project' },
              { day: 90, label: 'Recognized contributor, 20+ PRs' },
            ],
            resources: [
              { type: 'website', title: 'Good First Issues', url: 'https://goodfirstissues.com' },
              { type: 'website', title: 'GitHub Explore', url: 'https://github.com/explore' },
            ],
          },
        },
      },
    },
  },

  // ─── STUDENT ───
  student: {
    subGoals: {
      civil_services: {
        label: 'Civil Services / UPSC', icon: 'Scale',
        tracks: {
          prelims: {
            label: 'Prelims Focus',
            schedule: [
              { time: '6:00-7:00', label: 'Current Affairs (Hindu + PIB)', category: 'current_affairs', duration: 60 },
              { time: '7:00-7:30', label: 'Exercise', category: 'health', duration: 30 },
              { time: '8:00-11:00', label: 'GS Paper I (History/Polity/Geography)', category: 'learning', duration: 180 },
              { time: '11:30-1:30', label: 'CSAT / Aptitude', category: 'practice', duration: 120 },
              { time: '2:30-5:30', label: 'GS (Economy/Environment/Science)', category: 'learning', duration: 180 },
              { time: '6:00-8:00', label: 'MCQ Practice + PYQs', category: 'practice', duration: 120 },
              { time: '9:00-10:00', label: 'Revision + Notes', category: 'review', duration: 60 },
            ],
            checklist: [
              { id: 'news', label: 'Read The Hindu / Indian Express', category: 'current_affairs' },
              { id: 'ca_notes', label: 'Current Affairs Notes', category: 'current_affairs' },
              { id: 'gs', label: 'GS Study (3+ hrs)', category: 'learning' },
              { id: 'mcq', label: 'MCQ Practice (50+ questions)', category: 'practice' },
              { id: 'revision', label: 'Revise Previous Notes', category: 'review' },
              { id: 'exercise', label: 'Physical Exercise', category: 'health' },
            ],
            milestones: [
              { day: 30, label: 'Polity + History basics complete' },
              { day: 60, label: 'Geography + Economy covered' },
              { day: 90, label: 'Full syllabus once + 10 mock tests' },
            ],
            resources: [
              { type: 'book', title: 'Laxmikanth — Indian Polity' },
              { type: 'book', title: 'Spectrum — Modern India' },
              { type: 'book', title: 'Shankar IAS — Environment' },
              { type: 'website', title: 'InsightsIAS', url: 'https://insightsonindia.com' },
              { type: 'youtube', title: 'StudyIQ', url: 'https://youtube.com/@StudyIQEducation' },
            ],
          },
          mains: {
            label: 'Mains Focus',
            schedule: [
              { time: '6:00-7:00', label: 'Current Affairs + Editorial Analysis', category: 'current_affairs', duration: 60 },
              { time: '7:00-7:30', label: 'Exercise', category: 'health', duration: 30 },
              { time: '8:00-11:00', label: 'GS Answer Writing Practice', category: 'writing', duration: 180 },
              { time: '11:30-1:30', label: 'Optional Subject Study', category: 'learning', duration: 120 },
              { time: '2:30-5:00', label: 'Essay Practice + Ethics Case Studies', category: 'writing', duration: 150 },
              { time: '5:30-7:00', label: 'GS Deep Study', category: 'learning', duration: 90 },
              { time: '8:30-10:00', label: 'Revision + Note Making', category: 'review', duration: 90 },
            ],
            checklist: [
              { id: 'editorial', label: 'Editorial Analysis', category: 'current_affairs' },
              { id: 'answer', label: 'Answer Writing (5+ answers)', category: 'writing' },
              { id: 'optional', label: 'Optional Subject (2hr+)', category: 'learning' },
              { id: 'essay', label: 'Essay / Ethics Practice', category: 'writing' },
              { id: 'revision', label: 'Revision', category: 'review' },
              { id: 'exercise', label: 'Exercise', category: 'health' },
            ],
            milestones: [
              { day: 30, label: 'Answer writing fluency, 100+ answers practiced' },
              { day: 60, label: 'Optional syllabus 50% done, Essay strategy set' },
              { day: 90, label: 'Full GS + Optional ready, 5+ mock tests' },
            ],
            resources: [
              { type: 'website', title: 'Drishti IAS', url: 'https://drishtiias.com' },
              { type: 'book', title: 'Ethics, Integrity & Aptitude — Lexicon' },
              { type: 'youtube', title: 'Drishti IAS', url: 'https://youtube.com/@DrishtiIASvideos' },
            ],
          },
          full_cycle: {
            label: 'Complete UPSC Cycle',
            schedule: [
              { time: '6:00-7:00', label: 'Current Affairs', category: 'current_affairs', duration: 60 },
              { time: '7:00-7:30', label: 'Exercise', category: 'health', duration: 30 },
              { time: '8:00-11:00', label: 'Core GS Study', category: 'learning', duration: 180 },
              { time: '11:30-1:00', label: 'Answer Writing / MCQs', category: 'practice', duration: 90 },
              { time: '2:00-4:30', label: 'Optional Subject', category: 'learning', duration: 150 },
              { time: '5:00-6:30', label: 'Essay / Ethics', category: 'writing', duration: 90 },
              { time: '8:00-9:30', label: 'Revision + PYQs', category: 'review', duration: 90 },
            ],
            checklist: [
              { id: 'ca', label: 'Current Affairs', category: 'current_affairs' },
              { id: 'gs', label: 'GS Study (3hr+)', category: 'learning' },
              { id: 'answer', label: 'Answer Writing / MCQ', category: 'practice' },
              { id: 'optional', label: 'Optional Subject', category: 'learning' },
              { id: 'revision', label: 'Revision', category: 'review' },
              { id: 'exercise', label: 'Exercise', category: 'health' },
            ],
            milestones: [
              { day: 90, label: 'Phase 1: Foundation complete' },
              { day: 180, label: 'Phase 2: Prelims ready' },
              { day: 270, label: 'Phase 3: Mains ready' },
              { day: 365, label: 'Phase 4: Interview ready' },
            ],
            resources: [
              { type: 'book', title: 'NCERT Series (6th-12th)' },
              { type: 'website', title: 'UPSC Syllabus', url: 'https://upsc.gov.in' },
              { type: 'youtube', title: 'Unacademy UPSC', url: 'https://youtube.com/@UnacademyIAS' },
            ],
          },
        },
      },
      gate_tech: {
        label: 'GATE / Tech Exams', icon: 'Cpu',
        tracks: {
          gate_cse: {
            label: 'GATE CSE',
            schedule: [
              { time: '7:00-7:30', label: 'Exercise', category: 'health', duration: 30 },
              { time: '8:00-11:00', label: 'Core Subject Study', category: 'learning', duration: 180 },
              { time: '11:30-1:00', label: 'Problem Solving + PYQs', category: 'practice', duration: 90 },
              { time: '2:00-4:30', label: 'Subject 2 Study', category: 'learning', duration: 150 },
              { time: '5:00-6:30', label: 'Mock Test / Quiz', category: 'practice', duration: 90 },
              { time: '8:00-9:00', label: 'Revision', category: 'review', duration: 60 },
            ],
            checklist: [
              { id: 'subject', label: 'Core Subject Study (3hr+)', category: 'learning' },
              { id: 'problems', label: 'Practice Problems (30+)', category: 'practice' },
              { id: 'mock', label: 'Mock Test / PYQs', category: 'practice' },
              { id: 'revision', label: 'Revision', category: 'review' },
              { id: 'exercise', label: 'Exercise', category: 'health' },
            ],
            milestones: [
              { day: 30, label: 'DS, Algo, OS basics done' },
              { day: 60, label: 'DBMS, CN, TOC covered' },
              { day: 90, label: 'Full syllabus + 20 mocks' },
            ],
            resources: [
              { type: 'website', title: 'GATE Overflow', url: 'https://gateoverflow.in' },
              { type: 'youtube', title: 'Gate Smashers', url: 'https://youtube.com/@GateSmashers' },
            ],
          },
        },
      },
      cat_mba: {
        label: 'MBA / CAT Prep', icon: 'TrendingUp',
        tracks: {
          cat_full: {
            label: 'CAT Full Prep',
            schedule: [
              { time: '7:00-7:30', label: 'Exercise', category: 'health', duration: 30 },
              { time: '8:00-10:00', label: 'Quant Practice', category: 'practice', duration: 120 },
              { time: '10:30-12:30', label: 'VARC (Reading + Grammar)', category: 'learning', duration: 120 },
              { time: '1:30-3:30', label: 'DILR Sets', category: 'practice', duration: 120 },
              { time: '4:00-5:30', label: 'Mock Test Analysis', category: 'review', duration: 90 },
              { time: '8:00-9:00', label: 'Reading / GK', category: 'reading', duration: 60 },
            ],
            checklist: [
              { id: 'quant', label: 'Quant Practice (2hr+)', category: 'practice' },
              { id: 'varc', label: 'VARC Practice', category: 'learning' },
              { id: 'dilr', label: 'DILR Sets (3+)', category: 'practice' },
              { id: 'mock', label: 'Mock Test / Analysis', category: 'review' },
              { id: 'reading', label: 'Reading / GK', category: 'reading' },
              { id: 'exercise', label: 'Exercise', category: 'health' },
            ],
            milestones: [
              { day: 30, label: 'Quant basics, VARC fundamentals done' },
              { day: 60, label: 'All sections intermediate, 10 mocks' },
              { day: 90, label: 'Target percentile ready, 25+ mocks' },
            ],
            resources: [
              { type: 'book', title: 'Arun Sharma — Quant' },
              { type: 'website', title: 'IMS CAT', url: 'https://imsindia.com' },
            ],
          },
        },
      },
      board_exams: {
        label: 'Board Exams / School', icon: 'School',
        tracks: {
          boards_science: {
            label: 'Science Stream',
            schedule: [
              { time: '6:30-7:00', label: 'Exercise', category: 'health', duration: 30 },
              { time: '7:30-9:30', label: 'Physics', category: 'learning', duration: 120 },
              { time: '10:00-12:00', label: 'Chemistry', category: 'learning', duration: 120 },
              { time: '1:00-3:00', label: 'Mathematics', category: 'practice', duration: 120 },
              { time: '3:30-5:00', label: 'Biology / CS', category: 'learning', duration: 90 },
              { time: '7:00-8:30', label: 'Revision + Problem Practice', category: 'review', duration: 90 },
            ],
            checklist: [
              { id: 'phy', label: 'Physics Study + Problems', category: 'learning' },
              { id: 'chem', label: 'Chemistry Study', category: 'learning' },
              { id: 'math', label: 'Math Practice (1hr+)', category: 'practice' },
              { id: 'bio', label: 'Biology / CS', category: 'learning' },
              { id: 'revision', label: 'Revision', category: 'review' },
              { id: 'exercise', label: 'Exercise', category: 'health' },
            ],
            milestones: [
              { day: 30, label: '50% syllabus covered in all subjects' },
              { day: 60, label: 'Full syllabus + sample papers' },
              { day: 90, label: '10+ practice papers, revision complete' },
            ],
            resources: [
              { type: 'book', title: 'NCERT Textbooks' },
              { type: 'youtube', title: 'Physics Wallah', url: 'https://youtube.com/@PhysicsWallah' },
            ],
          },
          boards_commerce: {
            label: 'Commerce Stream',
            schedule: [
              { time: '7:00-9:00', label: 'Accountancy', category: 'practice', duration: 120 },
              { time: '9:30-11:30', label: 'Business Studies / Economics', category: 'learning', duration: 120 },
              { time: '12:00-1:30', label: 'Math / IP', category: 'practice', duration: 90 },
              { time: '2:30-4:00', label: 'English / Language', category: 'learning', duration: 90 },
              { time: '7:00-8:30', label: 'Revision', category: 'review', duration: 90 },
            ],
            checklist: [
              { id: 'accounts', label: 'Accountancy Practice', category: 'practice' },
              { id: 'bst', label: 'Business Studies / Econ', category: 'learning' },
              { id: 'math', label: 'Math / IP Practice', category: 'practice' },
              { id: 'revision', label: 'Revision + Notes', category: 'review' },
              { id: 'exercise', label: 'Exercise', category: 'health' },
            ],
            milestones: [
              { day: 30, label: 'Core chapters of all subjects done' },
              { day: 60, label: 'Full syllabus covered' },
              { day: 90, label: 'Revision + full practice papers done' },
            ],
            resources: [{ type: 'book', title: 'TS Grewal — Accountancy' }],
          },
        },
      },
      study_abroad: {
        label: 'Study Abroad / GRE / IELTS', icon: 'Globe',
        tracks: {
          gre_prep: {
            label: 'GRE Prep',
            schedule: [
              { time: '8:00-10:00', label: 'Verbal (RC + TC + SE)', category: 'learning', duration: 120 },
              { time: '10:30-12:30', label: 'Quant Practice', category: 'practice', duration: 120 },
              { time: '1:30-3:00', label: 'AWA Essay Practice', category: 'writing', duration: 90 },
              { time: '3:30-5:00', label: 'Vocabulary / Word Lists', category: 'learning', duration: 90 },
              { time: '7:00-8:00', label: 'Mock Test / Analysis', category: 'review', duration: 60 },
            ],
            checklist: [
              { id: 'verbal', label: 'Verbal Practice', category: 'learning' },
              { id: 'quant', label: 'Quant Practice', category: 'practice' },
              { id: 'vocab', label: 'Learn 20 New Words', category: 'learning' },
              { id: 'essay', label: 'AWA Essay', category: 'writing' },
              { id: 'exercise', label: 'Exercise', category: 'health' },
            ],
            milestones: [
              { day: 30, label: 'Vocab base built, Quant basics' },
              { day: 60, label: '5+ full mocks, target score range' },
              { day: 90, label: 'Test day ready, 320+ target' },
            ],
            resources: [
              { type: 'book', title: 'Manhattan 5lb Book of Practice' },
              { type: 'website', title: 'Gregmat', url: 'https://gregmat.com' },
            ],
          },
        },
      },
      general_academic: {
        label: 'General Academics', icon: 'BookOpen',
        tracks: {
          college: {
            label: 'College Semester Prep',
            schedule: [
              { time: '8:00-12:00', label: 'Lectures / Classes', category: 'learning', duration: 240 },
              { time: '1:00-3:00', label: 'Assignments / Lab Work', category: 'project', duration: 120 },
              { time: '3:30-5:30', label: 'Self Study', category: 'learning', duration: 120 },
              { time: '7:00-8:00', label: 'Reading', category: 'reading', duration: 60 },
              { time: '8:30-9:30', label: 'Revision', category: 'review', duration: 60 },
            ],
            checklist: [
              { id: 'attend', label: 'Attend Lectures', category: 'learning' },
              { id: 'assign', label: 'Complete Assignments', category: 'project' },
              { id: 'study', label: 'Self Study (2hr+)', category: 'learning' },
              { id: 'revision', label: 'Revision', category: 'review' },
              { id: 'exercise', label: 'Exercise', category: 'health' },
            ],
            milestones: [
              { day: 30, label: 'All subjects on track, no backlogs' },
              { day: 60, label: 'Mid-sem prep complete' },
              { day: 90, label: 'End-sem ready, CGPA target met' },
            ],
            resources: [],
          },
        },
      },
    },
  },

  // ─── ATHLETE ───
  athlete: {
    subGoals: {
      muscle_gain: {
        label: 'Build Muscle / Bulk', icon: 'Dumbbell',
        tracks: {
          hypertrophy: {
            label: 'Hypertrophy Program',
            schedule: [
              { time: '6:00-7:30', label: 'Resistance Training', category: 'fitness', duration: 90 },
              { time: '7:30-8:00', label: 'Post-Workout Meal', category: 'health', duration: 30 },
              { time: '12:00-12:30', label: 'Mobility / Stretching', category: 'fitness', duration: 30 },
              { time: '5:00-5:30', label: 'Light Cardio / Walk', category: 'fitness', duration: 30 },
              { time: '9:00-9:30', label: 'Log Meals + Body Metrics', category: 'health', duration: 30 },
            ],
            checklist: [
              { id: 'train', label: 'Complete Training Session', category: 'fitness' },
              { id: 'protein', label: 'Hit Protein Target (1g/lb)', category: 'health' },
              { id: 'calories', label: 'Hit Calorie Surplus', category: 'health' },
              { id: 'water', label: 'Drink 3L+ Water', category: 'health' },
              { id: 'sleep', label: '7-8 Hours Sleep', category: 'health' },
              { id: 'log', label: 'Log Body Metrics', category: 'health' },
            ],
            milestones: [
              { day: 30, label: 'Strength baseline set, form perfected' },
              { day: 60, label: 'Progressive overload visible, +2-3 lbs' },
              { day: 90, label: 'Visible muscle gain, all lifts improved' },
            ],
            resources: [
              { type: 'youtube', title: 'Jeff Nippard', url: 'https://youtube.com/@JeffNippard' },
              { type: 'book', title: 'Starting Strength — Mark Rippetoe' },
            ],
          },
        },
      },
      fat_loss: {
        label: 'Cut / Fat Loss', icon: 'TrendingDown',
        tracks: {
          cutting: {
            label: 'Structured Cut',
            schedule: [
              { time: '6:00-7:00', label: 'Fasted Cardio (optional)', category: 'fitness', duration: 60 },
              { time: '7:30-9:00', label: 'Resistance Training', category: 'fitness', duration: 90 },
              { time: '12:00-12:30', label: 'Walk / NEAT', category: 'fitness', duration: 30 },
              { time: '5:00-5:30', label: 'HIIT / Cardio', category: 'fitness', duration: 30 },
              { time: '9:00-9:30', label: 'Meal Prep + Log', category: 'health', duration: 30 },
            ],
            checklist: [
              { id: 'train', label: 'Resistance Training', category: 'fitness' },
              { id: 'deficit', label: 'Calorie Deficit Maintained', category: 'health' },
              { id: 'protein', label: 'High Protein Intake', category: 'health' },
              { id: 'steps', label: '10k+ Steps', category: 'fitness' },
              { id: 'water', label: 'Hydration Goal', category: 'health' },
              { id: 'log', label: 'Log Weight + Measurements', category: 'health' },
            ],
            milestones: [
              { day: 30, label: '-3 to 5 lbs, routine established' },
              { day: 60, label: '-8 to 12 lbs, visible definition' },
              { day: 90, label: 'Target body fat % reached' },
            ],
            resources: [
              { type: 'youtube', title: 'Renaissance Periodization', url: 'https://youtube.com/@RenaissancePeriodization' },
            ],
          },
        },
      },
      endurance: {
        label: 'Marathon / Endurance', icon: 'Activity',
        tracks: {
          marathon_training: {
            label: 'Marathon Training',
            schedule: [
              { time: '5:30-7:00', label: 'Run Training', category: 'fitness', duration: 90 },
              { time: '7:00-7:30', label: 'Cool Down + Stretch', category: 'fitness', duration: 30 },
              { time: '12:00-12:30', label: 'Cross Training / Mobility', category: 'fitness', duration: 30 },
              { time: '8:00-8:30', label: 'Log Run Metrics', category: 'health', duration: 30 },
            ],
            checklist: [
              { id: 'run', label: 'Complete Run Session', category: 'fitness' },
              { id: 'stretch', label: 'Stretch + Recovery', category: 'fitness' },
              { id: 'nutrition', label: 'Fueling / Carb Target', category: 'health' },
              { id: 'hydrate', label: 'Hydration', category: 'health' },
              { id: 'sleep', label: '8 Hours Sleep', category: 'health' },
              { id: 'log', label: 'Log Distance + Pace', category: 'health' },
            ],
            milestones: [
              { day: 30, label: 'Base building: 5K comfortable' },
              { day: 60, label: 'Half marathon distance achieved' },
              { day: 90, label: 'Race ready, full marathon distance' },
            ],
            resources: [
              { type: 'book', title: 'Daniels Running Formula' },
              { type: 'website', title: 'Strava', url: 'https://strava.com' },
            ],
          },
        },
      },
      general_fitness: {
        label: 'General Fitness', icon: 'Heart',
        tracks: {
          balanced: {
            label: 'Balanced Fitness',
            schedule: [
              { time: '6:30-7:30', label: 'Workout (Strength/Cardio)', category: 'fitness', duration: 60 },
              { time: '12:00-12:30', label: 'Walk / Active Break', category: 'fitness', duration: 30 },
              { time: '6:00-6:30', label: 'Yoga / Mobility', category: 'fitness', duration: 30 },
              { time: '9:00-9:15', label: 'Log Metrics', category: 'health', duration: 15 },
            ],
            checklist: [
              { id: 'workout', label: 'Complete Workout', category: 'fitness' },
              { id: 'nutrition', label: 'Eat Clean', category: 'health' },
              { id: 'water', label: 'Drink 2.5L+ Water', category: 'health' },
              { id: 'steps', label: '8k+ Steps', category: 'fitness' },
              { id: 'sleep', label: '7+ Hours Sleep', category: 'health' },
            ],
            milestones: [
              { day: 30, label: 'Consistent routine, baseline set' },
              { day: 60, label: 'Strength + endurance improved' },
              { day: 90, label: 'Visible transformation, habit locked in' },
            ],
            resources: [
              { type: 'youtube', title: 'Athlean-X', url: 'https://youtube.com/@ataborsen' },
            ],
          },
        },
      },
    },
  },

  // ─── FOUNDER ───
  founder: {
    subGoals: {
      build_mvp: {
        label: 'Build MVP / Launch', icon: 'Rocket',
        tracks: {
          solo_mvp: {
            label: 'Solo Builder MVP',
            schedule: [
              { time: '7:00-7:30', label: 'Exercise', category: 'health', duration: 30 },
              { time: '8:00-12:00', label: 'Deep Work — Build Product', category: 'project', duration: 240 },
              { time: '1:00-2:00', label: 'User Research / Feedback', category: 'work', duration: 60 },
              { time: '2:30-5:30', label: 'Continue Building', category: 'project', duration: 180 },
              { time: '6:00-7:00', label: 'Marketing / Landing Page', category: 'marketing', duration: 60 },
              { time: '8:00-9:00', label: 'Read / Learn', category: 'reading', duration: 60 },
            ],
            checklist: [
              { id: 'build', label: 'Build Product (4hr+ deep work)', category: 'project' },
              { id: 'users', label: 'Talk to Users / Get Feedback', category: 'work' },
              { id: 'ship', label: 'Ship Something Today', category: 'project' },
              { id: 'market', label: 'Marketing Activity', category: 'marketing' },
              { id: 'learn', label: 'Learn / Read', category: 'reading' },
              { id: 'exercise', label: 'Exercise', category: 'health' },
            ],
            milestones: [
              { day: 14, label: 'Core feature working' },
              { day: 30, label: 'MVP launched, first users' },
              { day: 60, label: '10+ active users, iteration' },
              { day: 90, label: 'Product-market fit signals' },
            ],
            resources: [
              { type: 'book', title: 'The Lean Startup — Eric Ries' },
              { type: 'book', title: 'Zero to One — Peter Thiel' },
              { type: 'website', title: 'Indie Hackers', url: 'https://indiehackers.com' },
            ],
          },
        },
      },
      growth: {
        label: 'Growth / Scale', icon: 'TrendingUp',
        tracks: {
          growth_hacking: {
            label: 'Growth Hacking',
            schedule: [
              { time: '7:00-7:30', label: 'Exercise', category: 'health', duration: 30 },
              { time: '8:00-10:00', label: 'Metrics Analysis / Data', category: 'work', duration: 120 },
              { time: '10:30-1:00', label: 'Growth Experiments', category: 'marketing', duration: 150 },
              { time: '2:00-4:00', label: 'Content / SEO / Ads', category: 'marketing', duration: 120 },
              { time: '4:30-6:00', label: 'Product Improvements', category: 'project', duration: 90 },
              { time: '8:00-9:00', label: 'Networking / Community', category: 'networking', duration: 60 },
            ],
            checklist: [
              { id: 'metrics', label: 'Review Growth Metrics', category: 'work' },
              { id: 'experiment', label: 'Run Growth Experiment', category: 'marketing' },
              { id: 'content', label: 'Create Content', category: 'marketing' },
              { id: 'product', label: 'Ship Product Update', category: 'project' },
              { id: 'network', label: 'Networking / Outreach', category: 'networking' },
              { id: 'exercise', label: 'Exercise', category: 'health' },
            ],
            milestones: [
              { day: 30, label: 'Growth channels identified, 2x users' },
              { day: 60, label: 'Scalable channel found, 5x users' },
              { day: 90, label: 'Sustainable growth engine running' },
            ],
            resources: [
              { type: 'book', title: 'Hacking Growth — Sean Ellis' },
              { type: 'website', title: 'GrowthHackers', url: 'https://growthhackers.com' },
            ],
          },
        },
      },
      revenue: {
        label: 'Revenue / Monetize', icon: 'DollarSign',
        tracks: {
          monetization: {
            label: 'First Revenue',
            schedule: [
              { time: '8:00-10:00', label: 'Sales Calls / Outreach', category: 'work', duration: 120 },
              { time: '10:30-12:30', label: 'Product Value Improvements', category: 'project', duration: 120 },
              { time: '1:30-3:00', label: 'Pricing / Conversion Optimization', category: 'work', duration: 90 },
              { time: '3:30-5:00', label: 'Content Marketing', category: 'marketing', duration: 90 },
              { time: '8:00-9:00', label: 'Revenue Analysis / Planning', category: 'review', duration: 60 },
            ],
            checklist: [
              { id: 'sales', label: 'Sales / Outreach Activity', category: 'work' },
              { id: 'product', label: 'Improve Product Value', category: 'project' },
              { id: 'revenue', label: 'Track Revenue Metrics', category: 'review' },
              { id: 'content', label: 'Marketing Content', category: 'marketing' },
              { id: 'exercise', label: 'Exercise', category: 'health' },
            ],
            milestones: [
              { day: 30, label: 'First paying customer' },
              { day: 60, label: '$1K MRR' },
              { day: 90, label: 'Repeatable sales process, $5K MRR' },
            ],
            resources: [
              { type: 'book', title: 'The Mom Test — Rob Fitzpatrick' },
            ],
          },
        },
      },
    },
  },

  // ─── CREATIVE ───
  creative: {
    subGoals: {
      writing: {
        label: 'Writing / Blogging', icon: 'PenTool',
        tracks: {
          daily_writer: {
            label: 'Daily Writing Habit',
            schedule: [
              { time: '6:00-6:30', label: 'Morning Pages / Journaling', category: 'writing', duration: 30 },
              { time: '7:00-7:30', label: 'Exercise', category: 'health', duration: 30 },
              { time: '8:00-11:00', label: 'Deep Writing Session', category: 'writing', duration: 180 },
              { time: '11:30-1:00', label: 'Research / Reading', category: 'reading', duration: 90 },
              { time: '2:00-4:00', label: 'Editing / Revising', category: 'writing', duration: 120 },
              { time: '4:30-5:30', label: 'Publish / Distribute', category: 'marketing', duration: 60 },
            ],
            checklist: [
              { id: 'write', label: 'Write 1000+ Words', category: 'writing' },
              { id: 'read', label: 'Read for Inspiration', category: 'reading' },
              { id: 'edit', label: 'Edit Previous Work', category: 'writing' },
              { id: 'publish', label: 'Publish / Share', category: 'marketing' },
              { id: 'exercise', label: 'Exercise', category: 'health' },
            ],
            milestones: [
              { day: 30, label: '30 articles / 30K words written' },
              { day: 60, label: 'Audience growing, consistent publishing' },
              { day: 90, label: 'Writing portfolio complete, monetization started' },
            ],
            resources: [
              { type: 'book', title: 'On Writing — Stephen King' },
              { type: 'website', title: 'Medium', url: 'https://medium.com' },
            ],
          },
        },
      },
      content_creation: {
        label: 'Video / Content Creation', icon: 'Video',
        tracks: {
          youtube_creator: {
            label: 'YouTube Creator',
            schedule: [
              { time: '7:00-7:30', label: 'Exercise', category: 'health', duration: 30 },
              { time: '8:00-10:00', label: 'Script Writing / Planning', category: 'writing', duration: 120 },
              { time: '10:30-1:00', label: 'Filming / Recording', category: 'project', duration: 150 },
              { time: '2:00-5:00', label: 'Editing / Post-Production', category: 'project', duration: 180 },
              { time: '5:30-6:30', label: 'Thumbnail + SEO + Upload', category: 'marketing', duration: 60 },
              { time: '8:00-9:00', label: 'Study Top Creators / Trend Research', category: 'learning', duration: 60 },
            ],
            checklist: [
              { id: 'script', label: 'Script / Plan Content', category: 'writing' },
              { id: 'create', label: 'Film / Record', category: 'project' },
              { id: 'edit', label: 'Edit Video', category: 'project' },
              { id: 'publish', label: 'Upload / Publish', category: 'marketing' },
              { id: 'learn', label: 'Study Trends / Competitors', category: 'learning' },
              { id: 'exercise', label: 'Exercise', category: 'health' },
            ],
            milestones: [
              { day: 30, label: '8+ videos published, workflow established' },
              { day: 60, label: '20+ videos, growing subscribers' },
              { day: 90, label: 'Consistent posting, monetization eligible' },
            ],
            resources: [
              { type: 'youtube', title: 'Ali Abdaal', url: 'https://youtube.com/@aliabdaal' },
              { type: 'book', title: 'YouTube Secrets — Sean Cannell' },
            ],
          },
        },
      },
      design: {
        label: 'Design / UI-UX', icon: 'Palette',
        tracks: {
          ui_designer: {
            label: 'UI/UX Design Path',
            schedule: [
              { time: '8:00-10:00', label: 'Design Theory / Course', category: 'learning', duration: 120 },
              { time: '10:30-1:00', label: 'Design Practice (Figma)', category: 'project', duration: 150 },
              { time: '2:00-4:00', label: 'Study Great Designs / Dribbble', category: 'learning', duration: 120 },
              { time: '4:30-6:00', label: 'Portfolio Work', category: 'project', duration: 90 },
            ],
            checklist: [
              { id: 'learn', label: 'Design Theory / Course', category: 'learning' },
              { id: 'practice', label: 'Design Practice', category: 'project' },
              { id: 'study', label: 'Study Great Designs', category: 'learning' },
              { id: 'portfolio', label: 'Portfolio / Case Study', category: 'project' },
              { id: 'exercise', label: 'Exercise', category: 'health' },
            ],
            milestones: [
              { day: 30, label: 'Design fundamentals, 3 projects' },
              { day: 60, label: '10 designs, portfolio started' },
              { day: 90, label: 'Portfolio complete, job-ready' },
            ],
            resources: [
              { type: 'website', title: 'Dribbble', url: 'https://dribbble.com' },
              { type: 'website', title: 'Figma', url: 'https://figma.com' },
            ],
          },
        },
      },
    },
  },

  // ─── LIFE OPTIMIZER ───
  general: {
    subGoals: {
      build_habits: {
        label: 'Build Core Habits', icon: 'CheckSquare',
        tracks: {
          habit_builder: {
            label: 'Atomic Habits System',
            schedule: [
              { time: '6:00-6:30', label: 'Morning Routine', category: 'mindset', duration: 30 },
              { time: '6:30-7:00', label: 'Exercise', category: 'health', duration: 30 },
              { time: '7:00-7:15', label: 'Journaling', category: 'mindset', duration: 15 },
              { time: '9:00-12:00', label: 'Priority Work Block', category: 'work', duration: 180 },
              { time: '1:00-4:00', label: 'Focus Work Block 2', category: 'work', duration: 180 },
              { time: '5:00-6:00', label: 'Learning / Growth', category: 'learning', duration: 60 },
              { time: '9:00-9:30', label: 'Evening Review + Plan Tomorrow', category: 'review', duration: 30 },
            ],
            checklist: [
              { id: 'morning', label: 'Complete Morning Routine', category: 'mindset' },
              { id: 'exercise', label: 'Exercise (30 min+)', category: 'health' },
              { id: 'priority', label: 'Complete #1 Priority', category: 'work' },
              { id: 'learn', label: 'Learn Something New', category: 'learning' },
              { id: 'journal', label: 'Journal / Reflect', category: 'mindset' },
              { id: 'review', label: 'Evening Review', category: 'review' },
            ],
            milestones: [
              { day: 7, label: 'Morning routine established' },
              { day: 21, label: 'Core habits feeling automatic' },
              { day: 66, label: 'Habits fully locked in (science-backed)' },
              { day: 90, label: 'Complete system transformation' },
            ],
            resources: [
              { type: 'book', title: 'Atomic Habits — James Clear' },
              { type: 'book', title: 'The Power of Habit — Charles Duhigg' },
            ],
          },
        },
      },
      discipline: {
        label: 'Extreme Discipline', icon: 'Shield',
        tracks: {
          monk_mode: {
            label: '75 Hard / Monk Mode',
            schedule: [
              { time: '5:00-6:00', label: 'Workout #1 (Outdoor)', category: 'fitness', duration: 60 },
              { time: '6:00-6:30', label: 'Cold Shower + Reading', category: 'mindset', duration: 30 },
              { time: '7:00-12:00', label: 'Deep Focused Work', category: 'work', duration: 300 },
              { time: '1:00-5:00', label: 'Deep Work Block 2', category: 'work', duration: 240 },
              { time: '5:30-6:30', label: 'Workout #2', category: 'fitness', duration: 60 },
              { time: '7:00-8:00', label: 'Read 10 Pages', category: 'reading', duration: 60 },
              { time: '8:00-8:30', label: 'Review + Plan', category: 'review', duration: 30 },
            ],
            checklist: [
              { id: 'workout1', label: 'Workout #1 (Outdoor)', category: 'fitness' },
              { id: 'workout2', label: 'Workout #2', category: 'fitness' },
              { id: 'read', label: 'Read 10 Pages', category: 'reading' },
              { id: 'diet', label: 'Follow Diet (No Cheat)', category: 'health' },
              { id: 'water', label: 'Drink 1 Gallon Water', category: 'health' },
              { id: 'photo', label: 'Progress Photo', category: 'health' },
              { id: 'no_alcohol', label: 'No Alcohol', category: 'mindset' },
            ],
            milestones: [
              { day: 15, label: 'Past the hardest phase, routine set' },
              { day: 30, label: 'Mental toughness building' },
              { day: 75, label: '75 Hard COMPLETE!' },
              { day: 90, label: 'Transformed — discipline is identity' },
            ],
            resources: [
              { type: 'book', title: "Can't Hurt Me — David Goggins" },
              { type: 'book', title: 'Discipline Equals Freedom — Jocko Willink' },
            ],
          },
        },
      },
      work_life_balance: {
        label: 'Work-Life Balance', icon: 'Scale',
        tracks: {
          balanced_life: {
            label: 'Balanced Life System',
            schedule: [
              { time: '6:30-7:00', label: 'Morning Meditation', category: 'mindset', duration: 30 },
              { time: '7:00-7:30', label: 'Exercise', category: 'health', duration: 30 },
              { time: '9:00-12:00', label: 'Work — Focus Block', category: 'work', duration: 180 },
              { time: '1:00-4:00', label: 'Work — Meetings / Collab', category: 'work', duration: 180 },
              { time: '5:00-6:30', label: 'Personal Time / Hobby', category: 'custom', duration: 90 },
              { time: '7:00-8:00', label: 'Family / Social Time', category: 'custom', duration: 60 },
              { time: '9:00-9:30', label: 'Wind Down + Review', category: 'review', duration: 30 },
            ],
            checklist: [
              { id: 'meditate', label: 'Meditate / Breathwork', category: 'mindset' },
              { id: 'exercise', label: 'Exercise', category: 'health' },
              { id: 'work', label: 'Complete Work Priorities', category: 'work' },
              { id: 'hobby', label: 'Personal Hobby Time', category: 'custom' },
              { id: 'social', label: 'Social / Family Time', category: 'custom' },
              { id: 'review', label: 'Daily Review', category: 'review' },
            ],
            milestones: [
              { day: 30, label: 'Boundaries established, routine stable' },
              { day: 60, label: 'Energy and satisfaction improved' },
              { day: 90, label: 'Sustainable system running, no burnout' },
            ],
            resources: [
              { type: 'book', title: 'Essentialism — Greg McKeown' },
              { type: 'book', title: 'Deep Work — Cal Newport' },
            ],
          },
        },
      },
    },
  },
};

// ============================================
// HELPER FUNCTIONS — Scalable API
// ============================================

/** Get all sub-goals for a role */
export function getSubGoals(roleId) {
  const role = DECISION_TREE[roleId];
  if (!role) return [];
  return Object.entries(role.subGoals).map(([id, sg]) => ({
    id, label: sg.label, icon: sg.icon,
  }));
}

/** Get all tracks for a role's sub-goal */
export function getTracks(roleId, subGoalId) {
  const sg = DECISION_TREE[roleId]?.subGoals?.[subGoalId];
  if (!sg) return [];
  return Object.entries(sg.tracks).map(([id, t]) => ({
    id, label: t.label,
  }));
}

/** Get the full leaf config for a track */
export function getTrackConfig(roleId, subGoalId, trackId) {
  return DECISION_TREE[roleId]?.subGoals?.[subGoalId]?.tracks?.[trackId] || null;
}

/** Get saved user track from localStorage */
export function getSavedTrack() {
  try {
    return JSON.parse(localStorage.getItem('user-track') || 'null');
  } catch { return null; }
}

/** Save user track selection */
export function saveTrack(roleId, subGoalId, trackId, extras = {}) {
  const data = { roleId, subGoalId, trackId, ...extras, savedAt: new Date().toISOString() };
  localStorage.setItem('user-track', JSON.stringify(data));
  return data;
}

/** Get human-readable path label e.g. "Student → UPSC → Prelims" */
export function getTrackLabel(roleId, subGoalId, trackId) {
  const sg = DECISION_TREE[roleId]?.subGoals?.[subGoalId];
  const track = sg?.tracks?.[trackId];
  if (!sg || !track) return '';
  return `${sg.label} → ${track.label}`;
}
