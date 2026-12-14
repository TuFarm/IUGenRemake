import {
  ClassObject,
  CourseObject,
  CoursesMap,
  FULL_CLASS_LABEL,
} from "./classInput";

export function getActiveClasses(courseObject: CourseObject) {
  return new Map(
    Array.from(courseObject.classesMap).filter(
      ([_, classObject]) => classObject.isActive
    )
  );
}

// Class ID is courseID + group + practice, e.g. "PE018IU06" -> "06".
export function getClassGroup(classObject: ClassObject) {
  if (classObject.group === undefined)
    return classObject.id.substring(classObject.courseID.length);
  return classObject.practice
    ? `${classObject.group}-${classObject.practice}`
    : classObject.group;
}

export function isClassFull(classObject: ClassObject) {
  const remaining = classObject.remaining?.trim();
  if (!remaining) return false;
  if (remaining == FULL_CLASS_LABEL) return true;
  return /^-?\d+$/.test(remaining) && Number(remaining) <= 0;
}

// Classes that bulk toggles may turn on: full classes are only turned on
// one by one, unless the whole course is full.
function getToggleableClasses(courseObject: CourseObject) {
  const classes = Array.from(courseObject.classesMap.values());
  const openClasses = classes.filter(
    (classObject) => !isClassFull(classObject)
  );
  return openClasses.length ? openClasses : classes;
}

// Default state for newly added classes: full classes start unchecked.
export function setDefaultClassStates(coursesMap: CoursesMap) {
  for (const courseObject of coursesMap.values()) {
    for (const classObject of courseObject.classesMap.values()) {
      classObject.isActive = !isClassFull(classObject);
    }
  }
}

export function getActiveCourses(coursesMap: CoursesMap) {
  return new Map(
    Array.from(coursesMap).filter(([_, courseObject]) => {
      for (const classObject of courseObject.classesMap.values()) {
        if (classObject.isActive) return true;
      }
      return false;
    })
  ) as CoursesMap;
}

export function toggleClassState(
  coursesMap: CoursesMap,
  classObject: ClassObject,
  state?: boolean
) {
  if (state === classObject.isActive) return classObject.isActive;

  classObject.isActive = !classObject.isActive;

  const courseObject = coursesMap.get(classObject.courseID);
  if (!courseObject) {
    throw Error(
      `Invalid ClassObject reference: ${classObject.courseID} - ${classObject.id}`
    );
  }

  return classObject.isActive;
}

export function deleteClass(coursesMap: CoursesMap, classObject: ClassObject) {
  const courseObject = coursesMap.get(classObject.courseID);
  const classesMap = courseObject?.classesMap;
  if (!courseObject || !classesMap?.has(classObject.id)) {
    throw Error(
      `Invalid ClassObject reference: ${classObject.courseID} - ${classObject.id}`
    );
  }

  classesMap.delete(classObject.id);

  if (courseObject.classesMap.size == 0) {
    coursesMap.delete(courseObject.id);
  }
}

export function getCourseState(courseObject: CourseObject) {
  return getToggleableClasses(courseObject).every(
    (classObject) => classObject.isActive
  );
}

export function toggleCourseState(
  coursesMap: CoursesMap,
  courseObject: CourseObject,
  state?: boolean
) {
  const newState = state ?? !getCourseState(courseObject);
  const classes = newState
    ? getToggleableClasses(courseObject)
    : courseObject.classesMap.values();

  for (const classObject of classes) {
    toggleClassState(coursesMap, classObject, newState);
  }

  return newState;
}

export function deleteCourse(
  coursesMap: CoursesMap,
  courseObject: CourseObject
) {
  if (!coursesMap.has(courseObject.id)) {
    throw Error(`Invalid CourseObject reference: ${courseObject.id}`);
  }

  coursesMap.delete(courseObject.id);
}

export function getAllState(coursesMap: CoursesMap) {
  if (coursesMap.size == 0) return false;
  for (const courseObject of coursesMap.values()) {
    if (!getCourseState(courseObject)) return false;
  }
  return true;
}

export function toggleAllState(coursesMap: CoursesMap, state?: boolean) {
  const newState = state ?? !getAllState(coursesMap);

  for (const courseObject of coursesMap.values()) {
    toggleCourseState(coursesMap, courseObject, newState);
  }

  return newState;
}

export function deleteAll(coursesMap: CoursesMap) {
  coursesMap.clear();
}

export function mergeCourses(
  prevCoursesMap: CoursesMap,
  newCoursesMap: CoursesMap
) {
  const coursesMap: CoursesMap = new Map(prevCoursesMap);

  for (const [courseKey, newCourseObject] of newCoursesMap) {
    const prevCourseObject = prevCoursesMap.get(courseKey);
    if (!prevCourseObject) {
      coursesMap.set(courseKey, newCourseObject);
      continue;
    }

    // Add new classes to the existing course instead of replacing it.
    const classesMap = new Map(prevCourseObject.classesMap);
    for (const [classKey, newClassObject] of newCourseObject.classesMap) {
      const prevClassObject = classesMap.get(classKey);
      // Keep the user's choice, unless the class has become full since.
      const becameFull =
        isClassFull(newClassObject) &&
        !!prevClassObject &&
        !isClassFull(prevClassObject);
      classesMap.set(classKey, {
        ...newClassObject,
        isActive:
          !becameFull && prevClassObject
            ? prevClassObject.isActive
            : newClassObject.isActive,
      });
    }
    coursesMap.set(courseKey, { ...prevCourseObject, classesMap });
  }

  return coursesMap;
}
