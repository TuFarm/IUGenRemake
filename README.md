# IUHaha

IUHaha is a remake of [IUGen 2](https://github.com/Khoa-bit/IUGen2) by Nguyễn Anh Khoa (with Hồ Nguyễn Phương Anh), maintained by TuFarm. Paste the course table copied from Edusoft and see every timetable without clashes.

- Reads the current Edusoft layout, including full classes (CL "Hết", unchecked by default) and exam-only EX groups (skipped).
- Keeps the class list minimal like the original IUGen (class code, size, seats left with a red "Hết" for full classes, day, start period, lecturer, room), in Vietnamese or English.
- Compares class date ranges (TG học), so half-semester classes in the same slot don't clash.
- Exports the chosen timetable as a PNG image, an .ics calendar, print/PDF, or a .json file you can import again in the add-drop week, when lecturers are revealed.

The sections below are the original IUGen story.

---

## Goals

Every semester students of [HCMC International University](https://hcmiu.edu.vn/) (AKA IUers)
have to register a lot of classes which leads to conflicting timelines.
It is well-known that the current scheduling process is very time-consuming and prone to errors.
Moreover, It is hard to come up with every possible schedules, so we would miss potential
schedule that fits us perfectly.

So, IUGen was built to be a fast and clean schedule generator for IUers.

## My Journey

The [first version of IUGen](https://github.com/Khoa-bit/IUGen) was built on
01/08/2021 as Python Script. Because It served me so well, I wanted to share and build
a more user-friendly interface of IUGen.

**So my goal with IUGen 2 was:**

- A fast and user-friendly web app.
- An opportunity to learn about Javascript and Typescript.
- To use a modern tech stack: ReactJS and TailwindCSS for Front end, NextJS for Back end.
- To learn about UI/UX design fundamentals.
- To learn about vector graphic basics.

**Here are some IUGen designs in Figma:**

<p align="center">
    <img style="width: 70%" src="public/Figma1.png" alt="IUGen in Figma design">
    <br/>IUGen in Figma design
</p>
<p align="center">
    <img style="width: 70%" src="public/Figma2.png" alt="IUGen Components in Figma design">
    <br/>IUGen Components in Figma design
</p>

**Here is IUGen web app:**

<p align="center">
    <img style="width: 70%" src="public/IUGenProduction.png" alt="IUGen in Production early 2022">
    <br/>IUGen in Production early 2022
</p>

## Try it out

IUGen is currently online on Vercel at: [https://iugen.vercel.app](https://iugen.vercel.app)

## Run it yourself

First, clone IUGen2 Github repository locally.

Second, run the development server:

```bash
yarn dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result. Done! :3
