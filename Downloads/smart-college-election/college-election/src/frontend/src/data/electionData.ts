import candidatePhoto01 from "../../../../../toWEBP/20251212_143332.webp";
import candidatePhoto02 from "../../../../../toWEBP/Dharshan.B.webp";
import candidatePhoto03 from "../../../../../toWEBP/Dhiwinprabha.R.webp";
import candidatePhoto04 from "../../../../../toWEBP/Kaviya shree.S.webp";
import candidatePhoto05 from "../../../../../toWEBP/NAVEEN S.webp";
import candidatePhoto07 from "../../../../../toWEBP/Thayalan.S.webp";
import candidatePhoto08 from "../../../../../toWEBP/WhatsApp Image 2026-07-03 at 11.33.50 AM.webp";
import candidatePhoto06 from "../../../../../toWEBP/pm_1780414339404_cmp.jpg.webp";
import type { Candidate, Position } from "../types/election";

const CANDIDATE_PHOTOS = [
  candidatePhoto01,
  candidatePhoto02,
  candidatePhoto03,
  candidatePhoto04,
  candidatePhoto05,
  candidatePhoto06,
  candidatePhoto07,
  candidatePhoto08,
] as const;

function getCandidateImage(slotIndex: number) {
  return CANDIDATE_PHOTOS[slotIndex % CANDIDATE_PHOTOS.length];
}

export const POSITIONS: Position[] = [
  {
    id: "president",
    title: "President",
    description:
      "Overall head of the student body, responsible for representing all students and leading the executive council.",
    icon: "",
  },
  {
    id: "vice-president",
    title: "Vice-President",
    description:
      "Supports the President in leadership duties and assumes responsibilities in their absence.",
    icon: " ",
  },
  {
    id: "secretary",
    title: "Secretary",
    description:
      "Manages official communications, meeting minutes, and administrative correspondence for the student council.",
    icon: " ",
  },
  {
    id: "joint-secretary",
    title: "Joint-Secretary",
    description:
      "Assists the Secretary with council operations, documentation, and cross-team coordination.",
    icon: " ",
  },
  {
    id: "sports-secretary",
    title: "Sports-Secretary",
    description:
      "Coordinates all sports events, inter-college competitions, and promotes student athletic participation.",
    icon: " ",
  },
  {
    id: "joint-sports-secretary",
    title: "Joint Sports-Secretary",
    description:
      "Supports sports event planning, participation drives, and athletic program execution.",
    icon: "",
  },
  {
    id: "cultural-secretary",
    title: "Cultural-Secretary",
    description:
      "Leads cultural festivals, arts programs, and celebrations that enrich campus life and student creativity.",
    icon: "",
  },
  {
    id: "joint-cultural-secretary",
    title: "Joint Cultural-Secretary",
    description:
      "Assists cultural program coordination, arts activities, and student engagement initiatives.",
    icon: "",
  },
];

export const CANDIDATES: Candidate[] = [
  // President
  {
    id: "c1",
    positionId: "president",
    name: "Arjun Mehta",
    description: "3rd Year Computer Science 24BSC00",
    imageUrl: getCandidateImage(0),
  },
  {
    id: "c2",
    positionId: "president",
    name: "Priya Sharma",
    description: "3rd Year Computer Science 24BSC00",
    imageUrl: getCandidateImage(1),
  },
  {
    id: "c3",
    positionId: "president",
    name: "Rahul Verma",
    description: "3rd Year Computer Science 24BSC00",
    imageUrl: getCandidateImage(2),
  },
  {
    id: "c4",
    positionId: "president",
    name: "Sneha Patel",
    description: "3rd Year Computer Science 24BSC00",
    imageUrl: getCandidateImage(3),
  },
  {
    id: "c5",
    positionId: "president",
    name: "Vikram Singh",
    description: "3rd Year Computer Science 24BSC00",
    imageUrl: getCandidateImage(4),
  },
  {
    id: "c6",
    positionId: "president",
    name: "Ananya Krishnan",
    description: "3rd Year Computer Science 24BSC00",
    imageUrl: getCandidateImage(5),
  },
  {
    id: "c7",
    positionId: "president",
    name: "Rohan Desai",
    description: "3rd Year Computer Science 24BSC00",
    imageUrl: getCandidateImage(6),
  },
  {
    id: "c8",
    positionId: "president",
    name: "Neel Rao",
    description: "3rd Year Computer Science 24BSC08",
    imageUrl: getCandidateImage(7),
  },
  // Vice-President
  {
    id: "vc1",
    positionId: "vice-president",
    name: "Kavya Nair",
    description: "3rd Year Computer Science 24BSC00",
    imageUrl: getCandidateImage(8),
  },
  {
    id: "vc2",
    positionId: "vice-president",
    name: "Ishaan Gupta",
    description: "3rd Year Computer Science 24BSC00",
    imageUrl: getCandidateImage(9),
  },
  {
    id: "vc3",
    positionId: "vice-president",
    name: "Divya Reddy",
    description: "3rd Year Computer Science 24BSC00",
    imageUrl: getCandidateImage(10),
  },
  {
    id: "vc4",
    positionId: "vice-president",
    name: "Manav Joshi",
    description: "3rd Year Computer Science 24BSC00",
    imageUrl: getCandidateImage(11),
  },
  {
    id: "vc5",
    positionId: "vice-president",
    name: "Pooja Iyer",
    description: "3rd Year Computer Science 24BSC00",
    imageUrl: getCandidateImage(12),
  },
  {
    id: "vc6",
    positionId: "vice-president",
    name: "Aditya Bose",
    description: "3rd Year Computer Science 24BSC00",
    imageUrl: getCandidateImage(13),
  },
  {
    id: "vc7",
    positionId: "vice-president",
    name: "Rhea Kapoor",
    description: "3rd Year Computer Science 24BSC07",
    imageUrl: getCandidateImage(14),
  },
  {
    id: "vc8",
    positionId: "vice-president",
    name: "Arnav Menon",
    description: "3rd Year Computer Science 24BSC08",
    imageUrl: getCandidateImage(15),
  },
  // Secretary
  {
    id: "s1",
    positionId: "secretary",
    name: "Meera Pillai",
    description: "3rd Year Computer Science 24BSC00",
    imageUrl: getCandidateImage(16),
  },
  {
    id: "s2",
    positionId: "secretary",
    name: "Kunal Shah",
    description: "3rd Year Computer Science 24BSC00",
    imageUrl: getCandidateImage(17),
  },
  {
    id: "s3",
    positionId: "secretary",
    name: "Tara Menon",
    description: "3rd Year Computer Science 24BSC00",
    imageUrl: getCandidateImage(18),
  },
  {
    id: "s4",
    positionId: "secretary",
    name: "Aarav Kapoor",
    description: "3rd Year Computer Science 24BSC00",
    imageUrl: getCandidateImage(19),
  },
  {
    id: "s5",
    positionId: "secretary",
    name: "Shreya Mishra",
    description: "3rd Year Computer Science 24BSC00",
    imageUrl: getCandidateImage(20),
  },
  {
    id: "s6",
    positionId: "secretary",
    name: "Nikhil Rawat",
    description: "3rd Year Computer Science 24BSC00",
    imageUrl: getCandidateImage(21),
  },
  {
    id: "s7",
    positionId: "secretary",
    name: "Isha Malhotra",
    description: "3rd Year Computer Science 24BSC07",
    imageUrl: getCandidateImage(22),
  },
  {
    id: "s8",
    positionId: "secretary",
    name: "Varun Nair",
    description: "3rd Year Computer Science 24BSC08",
    imageUrl: getCandidateImage(23),
  },
  // Joint-Secretary
  {
    id: "t1",
    positionId: "joint-secretary",
    name: "Riya Bansal",
    description: "3rd Year Computer Science 24BSC00",
    imageUrl: getCandidateImage(24),
  },
  {
    id: "t2",
    positionId: "joint-secretary",
    name: "Siddharth Rao",
    description: "3rd Year Computer Science 24BSC00",
    imageUrl: getCandidateImage(25),
  },
  {
    id: "t3",
    positionId: "joint-secretary",
    name: "Neha Tiwari",
    description: "3rd Year Computer Science 24BSC00",
    imageUrl: getCandidateImage(26),
  },
  {
    id: "t4",
    positionId: "joint-secretary",
    name: "Aryan Choudhary",
    description: "3rd Year Computer Science 24BSC00",
    imageUrl: getCandidateImage(27),
  },
  {
    id: "t5",
    positionId: "joint-secretary",
    name: "Sanya Khanna",
    description: "3rd Year Computer Science 24BSC00",
    imageUrl: getCandidateImage(28),
  },
  {
    id: "t6",
    positionId: "joint-secretary",
    name: "Dev Agarwal",
    description: "3rd Year Computer Science 24BSC00",
    imageUrl: getCandidateImage(29),
  },
  {
    id: "t7",
    positionId: "joint-secretary",
    name: "Mehul Sethi",
    description: "3rd Year Computer Science 24BSC07",
    imageUrl: getCandidateImage(30),
  },
  {
    id: "t8",
    positionId: "joint-secretary",
    name: "Kiara Shah",
    description: "3rd Year Computer Science 24BSC08",
    imageUrl: getCandidateImage(31),
  },
  // Sports-Secretary
  {
    id: "sp1",
    positionId: "sports-secretary",
    name: "Kabir Malhotra",
    description: "3rd Year Computer Science 24BSC00",
    imageUrl: getCandidateImage(32),
  },
  {
    id: "sp2",
    positionId: "sports-secretary",
    name: "Nisha Varma",
    description: "3rd Year Computer Science 24BSC00",
    imageUrl: getCandidateImage(33),
  },
  {
    id: "sp3",
    positionId: "sports-secretary",
    name: "Samar Walia",
    description: "3rd Year Computer Science 24BSC00",
    imageUrl: getCandidateImage(34),
  },
  {
    id: "sp4",
    positionId: "sports-secretary",
    name: "Leena Das",
    description: "3rd Year Computer Science 24BSC00",
    imageUrl: getCandidateImage(35),
  },
  {
    id: "sp5",
    positionId: "sports-secretary",
    name: "Aman Trivedi",
    description: "3rd Year Computer Science 24BSC00",
    imageUrl: getCandidateImage(36),
  },
  {
    id: "sp6",
    positionId: "sports-secretary",
    name: "Zara Sheikh",
    description: "3rd Year Computer Science 24BSC00",
    imageUrl: getCandidateImage(37),
  },
  {
    id: "sp7",
    positionId: "sports-secretary",
    name: "Rakesh Nambiar",
    description: "3rd Year Computer Science 24BSC07",
    imageUrl: getCandidateImage(38),
  },
  {
    id: "sp8",
    positionId: "sports-secretary",
    name: "Priti Menon",
    description: "3rd Year Computer Science 24BSC08",
    imageUrl: getCandidateImage(39),
  },
  // Joint Sports-Secretary
  {
    id: "cu1",
    positionId: "joint-sports-secretary",
    name: "Pallavi Sen",
    description: "3rd Year Computer Science 24BSC00",
    imageUrl: getCandidateImage(40),
  },
  {
    id: "cu2",
    positionId: "joint-sports-secretary",
    name: "Karthik Nambiar",
    description: "3rd Year Computer Science 24BSC00",
    imageUrl: getCandidateImage(41),
  },
  {
    id: "cu3",
    positionId: "joint-sports-secretary",
    name: "Ritu Bhatt",
    description: "3rd Year Computer Science 24BSC00",
    imageUrl: getCandidateImage(42),
  },
  {
    id: "cu4",
    positionId: "joint-sports-secretary",
    name: "Jay Kothari",
    description: "3rd Year Computer Science 24BSC00",
    imageUrl: getCandidateImage(43),
  },
  {
    id: "cu5",
    positionId: "joint-sports-secretary",
    name: "Aisha Farouk",
    description: "3rd Year Computer Science 24BSC00",
    imageUrl: getCandidateImage(44),
  },
  {
    id: "cu6",
    positionId: "joint-sports-secretary",
    name: "Mihir Doshi",
    description: "3rd Year Computer Science 24BSC00",
    imageUrl: getCandidateImage(45),
  },
  {
    id: "cu7",
    positionId: "joint-sports-secretary",
    name: "Chandni Mehta",
    description: "3rd Year Computer Science 24BSC00",
    imageUrl: getCandidateImage(46),
  },
  {
    id: "cu8",
    positionId: "joint-sports-secretary",
    name: "Neil Fernandes",
    description: "3rd Year Computer Science 24BSC08",
    imageUrl: getCandidateImage(47),
  },
  // Cultural-Secretary
  {
    id: "tl1",
    positionId: "cultural-secretary",
    name: "Yash Saxena",
    description: "3rd Year Computer Science 24BSC00",
    imageUrl: getCandidateImage(48),
  },
  {
    id: "tl2",
    positionId: "cultural-secretary",
    name: "Preethi Rajan",
    description: "3rd Year Computer Science 24BSC00",
    imageUrl: getCandidateImage(49),
  },
  {
    id: "tl3",
    positionId: "cultural-secretary",
    name: "Roshan Pillai",
    description: "3rd Year Computer Science 24BSC00",
    imageUrl: getCandidateImage(50),
  },
  {
    id: "tl4",
    positionId: "cultural-secretary",
    name: "Faisal Ahmed",
    description: "3rd Year Computer Science 24BSC00",
    imageUrl: getCandidateImage(51),
  },
  {
    id: "tl5",
    positionId: "cultural-secretary",
    name: "Shreya Kaul",
    description: "3rd Year Computer Science 24BSC00",
    imageUrl: getCandidateImage(52),
  },
  {
    id: "tl6",
    positionId: "cultural-secretary",
    name: "Tanmay Borkar",
    description: "3rd Year Computer Science 24BSC00",
    imageUrl: getCandidateImage(53),
  },
  {
    id: "tl7",
    positionId: "cultural-secretary",
    name: "Aditi Raman",
    description: "3rd Year Computer Science 24BSC07",
    imageUrl: getCandidateImage(54),
  },
  {
    id: "tl8",
    positionId: "cultural-secretary",
    name: "Omar Khan",
    description: "3rd Year Computer Science 24BSC08",
    imageUrl: getCandidateImage(55),
  },
  // Joint Cultural-Secretary
  {
    id: "cr1",
    positionId: "joint-cultural-secretary",
    name: "Simran Khosla",
    description: "3rd Year Computer Science 24BSC00",
    imageUrl: getCandidateImage(56),
  },
  {
    id: "cr2",
    positionId: "joint-cultural-secretary",
    name: "Param Gill",
    description: "3rd Year Computer Science 24BSC00",
    imageUrl: getCandidateImage(57),
  },
  {
    id: "cr3",
    positionId: "joint-cultural-secretary",
    name: "Amrita Negi",
    description: "3rd Year Computer Science 24BSC00",
    imageUrl: getCandidateImage(58),
  },
  {
    id: "cr4",
    positionId: "joint-cultural-secretary",
    name: "Dhruv Sharma",
    description: "3rd Year Computer Science 24BSC00",
    imageUrl: getCandidateImage(59),
  },
  {
    id: "cr5",
    positionId: "joint-cultural-secretary",
    name: "Nikita Jain",
    description: "3rd Year Computer Science 24BSC00",
    imageUrl: getCandidateImage(60),
  },
  {
    id: "cr6",
    positionId: "joint-cultural-secretary",
    name: "Rishabh Mathur",
    description: "3rd Year Computer Science 24BSC00",
    imageUrl: getCandidateImage(61),
  },
  {
    id: "cr7",
    positionId: "joint-cultural-secretary",
    name: "Tanya Dsouza",
    description: "3rd Year Computer Science 24BSC07",
    imageUrl: getCandidateImage(62),
  },
  {
    id: "cr8",
    positionId: "joint-cultural-secretary",
    name: "Vivek Iyer",
    description: "3rd Year Computer Science 24BSC08",
    imageUrl: getCandidateImage(63),
  },
];

export const getCandidatesForPosition = (positionId: string): Candidate[] =>
  CANDIDATES.filter((c) => c.positionId === positionId);
