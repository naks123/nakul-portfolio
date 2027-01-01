export type SkillGroup = {
  /** "Languages", "Libraries", or "Tools". */
  label: string;
  items: string[];
};

/**
 * Each group runs from most to least relevant to software, ML, and quant roles.
 * The jump menu reads this list too. Only add a skill
 * that real work backs up.
 */
export const skills: SkillGroup[] = [
  {
    label: "Languages",
    items: [
      "Python",
      "TypeScript",
      "JavaScript",
      "C",
      "SQL",
      "R",
      "Java",
      "MATLAB",
      "HTML/CSS",
      "LaTeX",
    ],
  },
  {
    label: "Libraries",
    items: [
      "PyTorch",
      "NumPy",
      "pandas",
      "SciPy",
      "scikit-learn",
      "React",
      "React Native",
      "Node.js",
      "Express.js",
      "pytest",
      "Streamlit",
      "Apache ECharts",
      "Matplotlib",
      "Tidyverse",
      "ggplot2",
      "jsPsych",
    ],
  },
  {
    label: "Tools",
    items: [
      "Git/GitHub",
      "Slurm",
      "Docker",
      "Supabase",
      "MongoDB",
      "Expo",
      "Claude Code",
      "Codex",
      "Jira",
      "Cursor",
      "Visual Studio Code",
    ],
  },
];
