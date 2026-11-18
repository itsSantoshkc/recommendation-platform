import { Children, isValidElement, useRef } from 'react'
import type { ReactElement, ReactNode } from 'react'
import { useFieldArray, useWatch } from 'react-hook-form'
import type { Control, UseFormRegister, UseFormSetValue } from 'react-hook-form'
import { FaPlus } from 'react-icons/fa6'

import { Button } from '#/components/ui/button'
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '#/components/ui/accordion'
import { Field, FieldGroup, FieldLabel } from '#/components/ui/field'
import { Input } from '#/components/ui/input'
import type { ResumeData } from '../schema/resume-data'
import {
  getOrderedResumeSections,
  resumeSectionTitles,
} from '../templates/content'
import type { ResumeSectionId } from '../templates/content'
import { ResumeEditorSection } from './resume-editor-section'
import {
  ResumeTextField,
  ResumeTextareaField,
  StringListField,
} from './resume-editor-fields'
import { ResumeRepeatableItem } from './resume-repeatable-item'
import { animateReorder } from './reorder-animation'

type ResumeEditorFormProps = {
  control: Control<ResumeData>
  register: UseFormRegister<ResumeData>
  setValue: UseFormSetValue<ResumeData>
}

type RepeatableSection =
  'experience' | 'education' | 'projects' | 'skills' | 'certifications'

type DraggedItem = {
  id: string
  section: RepeatableSection
}

type FieldWithKey = {
  fieldKey: string
}

export function ResumeEditorForm({
  control,
  register,
  setValue,
}: ResumeEditorFormProps) {
  const sectionOrderValue = useWatch({ control, name: 'sectionOrder' })
  const sectionOrder = getOrderedResumeSections(sectionOrderValue)
  const links = useFieldArray({
    control,
    name: 'basics.links',
    keyName: 'fieldKey',
  })
  const experience = useFieldArray({
    control,
    name: 'experience',
    keyName: 'fieldKey',
  })
  const education = useFieldArray({
    control,
    name: 'education',
    keyName: 'fieldKey',
  })
  const projects = useFieldArray({
    control,
    name: 'projects',
    keyName: 'fieldKey',
  })
  const skills = useFieldArray({
    control,
    name: 'skills',
    keyName: 'fieldKey',
  })
  const certifications = useFieldArray({
    control,
    name: 'certifications',
    keyName: 'fieldKey',
  })
  const draggedItem = useRef<DraggedItem | null>(null)
  const draggedSection = useRef<ResumeSectionId | null>(null)
  const itemElements = useRef(new Map<string, HTMLElement>())
  const sectionElements = useRef(new Map<ResumeSectionId, HTMLElement>())

  function dragStart(section: RepeatableSection, id: string) {
    draggedItem.current = { section, id }
  }

  function dragEnd() {
    draggedItem.current = null
  }

  function setItemRef(id: string, element: HTMLElement | null) {
    if (element) {
      itemElements.current.set(id, element)
    } else {
      itemElements.current.delete(id)
    }
  }

  function setSectionRef(id: ResumeSectionId, element: HTMLElement | null) {
    if (element) {
      sectionElements.current.set(id, element)
    } else {
      sectionElements.current.delete(id)
    }
  }

  function moveItem(
    fields: readonly FieldWithKey[],
    sourceId: string,
    targetId: string,
    move: (from: number, to: number) => void,
  ) {
    const sourceIndex = fields.findIndex((field) => field.fieldKey === sourceId)
    const targetIndex = fields.findIndex((field) => field.fieldKey === targetId)
    if (sourceIndex < 0 || targetIndex < 0 || sourceIndex === targetIndex)
      return

    const elements = fields
      .map(({ fieldKey }) => itemElements.current.get(fieldKey))
      .filter((element): element is HTMLElement => Boolean(element))
    animateReorder(elements, () => move(sourceIndex, targetIndex))
  }

  function moveToIndex(
    fields: readonly FieldWithKey[],
    fromIndex: number,
    toIndex: number,
    move: (from: number, to: number) => void,
  ) {
    if (
      fromIndex < 0 ||
      fromIndex >= fields.length ||
      toIndex < 0 ||
      toIndex >= fields.length
    ) {
      return
    }

    const source = fields.at(fromIndex)
    const target = fields.at(toIndex)
    if (!source || !target) return

    moveItem(fields, source.fieldKey, target.fieldKey, move)
  }

  function dropItem(
    section: RepeatableSection,
    targetId: string,
    sourceId: string,
    fields: readonly FieldWithKey[],
    move: (from: number, to: number) => void,
  ) {
    const source = draggedItem.current
    if (source?.section === section && source.id === sourceId) {
      moveItem(fields, source.id, targetId, move)
    }
    draggedItem.current = null
  }

  function moveSection(sourceId: ResumeSectionId, targetId: ResumeSectionId) {
    const sourceIndex = sectionOrder.indexOf(sourceId)
    const targetIndex = sectionOrder.indexOf(targetId)
    if (sourceIndex < 0 || targetIndex < 0 || sourceIndex === targetIndex)
      return

    const nextOrder = [...sectionOrder]
    nextOrder.splice(sourceIndex, 1)
    nextOrder.splice(targetIndex, 0, sourceId)
    const elements = sectionOrder
      .map((sectionId) => sectionElements.current.get(sectionId))
      .filter((element): element is HTMLElement => Boolean(element))

    animateReorder(elements, () => {
      setValue('sectionOrder', nextOrder, { shouldDirty: true })
    })
  }

  function moveSectionBy(sectionId: ResumeSectionId, offset: number) {
    const index = sectionOrder.indexOf(sectionId)
    const targetIndex = index + offset
    if (targetIndex < 0 || targetIndex >= sectionOrder.length) return
    const targetId = sectionOrder[targetIndex]
    moveSection(sectionId, targetId)
  }

  function dropSection(targetId: ResumeSectionId, sourceId: string) {
    const source = draggedSection.current
    if (source && source === sourceId) {
      moveSection(source, targetId)
    }
    draggedSection.current = null
  }

  const sectionNodes: ReactNode[] = [
    <AccordionItem key="basics" value="basics">
      <AccordionTrigger className="min-h-12 text-base">
        Personal details
      </AccordionTrigger>
      <AccordionContent>
        <FieldGroup className="grid gap-4 pt-3 sm:grid-cols-2">
          <ResumeTextField
            label="Full name"
            name="basics.fullName"
            register={register}
          />
          <ResumeTextField
            label="Professional headline"
            name="basics.headline"
            register={register}
          />
          <ResumeTextField
            label="Email"
            name="basics.email"
            type="email"
            register={register}
          />
          <ResumeTextField
            label="Phone"
            name="basics.phone"
            type="tel"
            register={register}
          />
          <ResumeTextField
            label="Location"
            name="basics.location"
            register={register}
          />
          <ResumeTextField
            label="Website"
            name="basics.website"
            type="url"
            placeholder="https://"
            register={register}
          />
          <Field className="sm:col-span-2">
            <FieldLabel>Links</FieldLabel>
            <FieldGroup>
              {links.fields.map((link, index) => (
                <FieldGroup
                  key={link.fieldKey}
                  className="grid gap-3 sm:grid-cols-2"
                >
                  <ResumeTextField
                    label="Label"
                    name={`basics.links.${index}.label`}
                    register={register}
                    placeholder="LinkedIn"
                  />
                  <ResumeTextField
                    label="URL"
                    name={`basics.links.${index}.url`}
                    type="url"
                    register={register}
                    placeholder="https://"
                  />
                  <Button
                    type="button"
                    variant="ghost"
                    className="min-h-10 w-fit sm:col-span-2"
                    onClick={() => links.remove(index)}
                  >
                    Remove link
                  </Button>
                </FieldGroup>
              ))}
            </FieldGroup>
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="mt-3 min-h-10"
              onClick={() =>
                links.append({
                  label: '',
                  url: '',
                })
              }
            >
              <FaPlus aria-hidden="true" data-icon="inline-start" />
              Add link
            </Button>
          </Field>
        </FieldGroup>
      </AccordionContent>
    </AccordionItem>,

    <ResumeEditorSection
      key="summary"
      sectionId="summary"
      sectionRef={(element) => setSectionRef('summary', element)}
      title={resumeSectionTitles.summary}
      index={sectionOrder.indexOf('summary')}
      itemCount={sectionOrder.length}
      onDragStart={(id) => {
        draggedSection.current = id
      }}
      onDragEnd={() => {
        draggedSection.current = null
      }}
      onDrop={(sourceId) => dropSection('summary', sourceId)}
      onMoveUp={() => moveSectionBy('summary', -1)}
      onMoveDown={() => moveSectionBy('summary', 1)}
    >
      <AccordionItem value="summary">
        <AccordionTrigger className="min-h-12 text-base">
          {resumeSectionTitles.summary}
        </AccordionTrigger>
        <AccordionContent>
          <ResumeTextareaField
            label="Professional summary"
            name="basics.summary"
            register={register}
            rows={5}
          />
        </AccordionContent>
      </AccordionItem>
    </ResumeEditorSection>,

    <ResumeEditorSection
      key="experience"
      sectionId="experience"
      sectionRef={(element) => setSectionRef('experience', element)}
      title={resumeSectionTitles.experience}
      index={sectionOrder.indexOf('experience')}
      itemCount={sectionOrder.length}
      onDragStart={(id) => {
        draggedSection.current = id
      }}
      onDragEnd={() => {
        draggedSection.current = null
      }}
      onDrop={(sourceId) => dropSection('experience', sourceId)}
      onMoveUp={() => moveSectionBy('experience', -1)}
      onMoveDown={() => moveSectionBy('experience', 1)}
    >
      <AccordionItem value="experience">
        <AccordionTrigger className="min-h-12 text-base">
          Experience
        </AccordionTrigger>
        <AccordionContent>
          <div className="flex flex-col gap-4 pt-3">
            {experience.fields.map((entry, index) => (
              <ResumeRepeatableItem
                key={entry.fieldKey}
                itemId={entry.fieldKey}
                itemRef={(element) => setItemRef(entry.fieldKey, element)}
                title={entry.role || entry.company}
                index={index}
                itemCount={experience.fields.length}
                onDragStart={(id) => dragStart('experience', id)}
                onDragEnd={dragEnd}
                onDrop={(sourceId) =>
                  dropItem(
                    'experience',
                    entry.fieldKey,
                    sourceId,
                    experience.fields,
                    experience.move,
                  )
                }
                onMoveUp={() =>
                  moveToIndex(
                    experience.fields,
                    index,
                    index - 1,
                    experience.move,
                  )
                }
                onMoveDown={() =>
                  moveToIndex(
                    experience.fields,
                    index,
                    index + 1,
                    experience.move,
                  )
                }
                onRemove={() => experience.remove(index)}
              >
                <FieldGroup className="grid gap-4 sm:grid-cols-2">
                  <ResumeTextField
                    label="Company"
                    name={`experience.${index}.company`}
                    register={register}
                  />
                  <ResumeTextField
                    label="Role"
                    name={`experience.${index}.role`}
                    register={register}
                  />
                  <ResumeTextField
                    label="Location"
                    name={`experience.${index}.location`}
                    register={register}
                  />
                  <ResumeTextField
                    label="Start date"
                    name={`experience.${index}.startDate`}
                    register={register}
                  />
                  <ResumeTextField
                    label="End date"
                    name={`experience.${index}.endDate`}
                    register={register}
                  />
                  <Field orientation="horizontal" className="items-center">
                    <Input
                      {...register(`experience.${index}.current`)}
                      id={`experience-${index}-current`}
                      type="checkbox"
                      className="size-4"
                    />
                    <FieldLabel htmlFor={`experience-${index}-current`}>
                      I currently work here
                    </FieldLabel>
                  </Field>
                </FieldGroup>
                <StringListField
                  control={control}
                  name={`experience.${index}.bullets`}
                  label="Highlights"
                  placeholder="Describe an accomplishment"
                />
              </ResumeRepeatableItem>
            ))}
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="min-h-10 w-fit"
              onClick={() =>
                experience.append({
                  id: crypto.randomUUID(),
                  company: '',
                  role: '',
                  location: '',
                  startDate: '',
                  endDate: '',
                  current: false,
                  bullets: [],
                })
              }
            >
              <FaPlus aria-hidden="true" data-icon="inline-start" />
              Add experience
            </Button>
          </div>
        </AccordionContent>
      </AccordionItem>
    </ResumeEditorSection>,

    <ResumeEditorSection
      key="education"
      sectionId="education"
      sectionRef={(element) => setSectionRef('education', element)}
      title={resumeSectionTitles.education}
      index={sectionOrder.indexOf('education')}
      itemCount={sectionOrder.length}
      onDragStart={(id) => {
        draggedSection.current = id
      }}
      onDragEnd={() => {
        draggedSection.current = null
      }}
      onDrop={(sourceId) => dropSection('education', sourceId)}
      onMoveUp={() => moveSectionBy('education', -1)}
      onMoveDown={() => moveSectionBy('education', 1)}
    >
      <AccordionItem value="education">
        <AccordionTrigger className="min-h-12 text-base">
          Education
        </AccordionTrigger>
        <AccordionContent>
          <div className="flex flex-col gap-4 pt-3">
            {education.fields.map((entry, index) => (
              <ResumeRepeatableItem
                key={entry.fieldKey}
                itemId={entry.fieldKey}
                itemRef={(element) => setItemRef(entry.fieldKey, element)}
                title={entry.school || entry.degree}
                index={index}
                itemCount={education.fields.length}
                onDragStart={(id) => dragStart('education', id)}
                onDragEnd={dragEnd}
                onDrop={(sourceId) =>
                  dropItem(
                    'education',
                    entry.fieldKey,
                    sourceId,
                    education.fields,
                    education.move,
                  )
                }
                onMoveUp={() =>
                  moveToIndex(
                    education.fields,
                    index,
                    index - 1,
                    education.move,
                  )
                }
                onMoveDown={() =>
                  moveToIndex(
                    education.fields,
                    index,
                    index + 1,
                    education.move,
                  )
                }
                onRemove={() => education.remove(index)}
              >
                <FieldGroup className="grid gap-4 sm:grid-cols-2">
                  <ResumeTextField
                    label="School"
                    name={`education.${index}.school`}
                    register={register}
                  />
                  <ResumeTextField
                    label="Degree"
                    name={`education.${index}.degree`}
                    register={register}
                  />
                  <ResumeTextField
                    label="Field of study"
                    name={`education.${index}.field`}
                    register={register}
                  />
                  <ResumeTextField
                    label="Grade"
                    name={`education.${index}.grade`}
                    register={register}
                  />
                  <ResumeTextField
                    label="Start date"
                    name={`education.${index}.startDate`}
                    register={register}
                  />
                  <ResumeTextField
                    label="End date"
                    name={`education.${index}.endDate`}
                    register={register}
                  />
                </FieldGroup>
                <StringListField
                  control={control}
                  name={`education.${index}.bullets`}
                  label="Highlights"
                  placeholder="Add an academic highlight"
                />
              </ResumeRepeatableItem>
            ))}
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="min-h-10 w-fit"
              onClick={() =>
                education.append({
                  id: crypto.randomUUID(),
                  school: '',
                  degree: '',
                  field: '',
                  startDate: '',
                  endDate: '',
                  grade: '',
                  bullets: [],
                })
              }
            >
              <FaPlus aria-hidden="true" data-icon="inline-start" />
              Add education
            </Button>
          </div>
        </AccordionContent>
      </AccordionItem>
    </ResumeEditorSection>,

    <ResumeEditorSection
      key="projects"
      sectionId="projects"
      sectionRef={(element) => setSectionRef('projects', element)}
      title={resumeSectionTitles.projects}
      index={sectionOrder.indexOf('projects')}
      itemCount={sectionOrder.length}
      onDragStart={(id) => {
        draggedSection.current = id
      }}
      onDragEnd={() => {
        draggedSection.current = null
      }}
      onDrop={(sourceId) => dropSection('projects', sourceId)}
      onMoveUp={() => moveSectionBy('projects', -1)}
      onMoveDown={() => moveSectionBy('projects', 1)}
    >
      <AccordionItem value="projects">
        <AccordionTrigger className="min-h-12 text-base">
          Projects
        </AccordionTrigger>
        <AccordionContent>
          <div className="flex flex-col gap-4 pt-3">
            {projects.fields.map((entry, index) => (
              <ResumeRepeatableItem
                key={entry.fieldKey}
                itemId={entry.fieldKey}
                itemRef={(element) => setItemRef(entry.fieldKey, element)}
                title={entry.name}
                index={index}
                itemCount={projects.fields.length}
                onDragStart={(id) => dragStart('projects', id)}
                onDragEnd={dragEnd}
                onDrop={(sourceId) =>
                  dropItem(
                    'projects',
                    entry.fieldKey,
                    sourceId,
                    projects.fields,
                    projects.move,
                  )
                }
                onMoveUp={() =>
                  moveToIndex(projects.fields, index, index - 1, projects.move)
                }
                onMoveDown={() =>
                  moveToIndex(projects.fields, index, index + 1, projects.move)
                }
                onRemove={() => projects.remove(index)}
              >
                <FieldGroup className="grid gap-4 sm:grid-cols-2">
                  <ResumeTextField
                    label="Project name"
                    name={`projects.${index}.name`}
                    register={register}
                  />
                  <ResumeTextField
                    label="Project URL"
                    name={`projects.${index}.url`}
                    type="url"
                    register={register}
                    placeholder="https://"
                  />
                </FieldGroup>
                <ResumeTextareaField
                  label="Description"
                  name={`projects.${index}.description`}
                  register={register}
                  rows={3}
                />
                <StringListField
                  control={control}
                  name={`projects.${index}.techStack`}
                  label="Technologies"
                  placeholder="React, TypeScript, ..."
                />
                <StringListField
                  control={control}
                  name={`projects.${index}.bullets`}
                  label="Highlights"
                  placeholder="Describe an outcome"
                />
              </ResumeRepeatableItem>
            ))}
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="min-h-10 w-fit"
              onClick={() =>
                projects.append({
                  id: crypto.randomUUID(),
                  name: '',
                  url: '',
                  description: '',
                  techStack: [],
                  bullets: [],
                })
              }
            >
              <FaPlus aria-hidden="true" data-icon="inline-start" />
              Add project
            </Button>
          </div>
        </AccordionContent>
      </AccordionItem>
    </ResumeEditorSection>,

    <ResumeEditorSection
      key="skills"
      sectionId="skills"
      sectionRef={(element) => setSectionRef('skills', element)}
      title={resumeSectionTitles.skills}
      index={sectionOrder.indexOf('skills')}
      itemCount={sectionOrder.length}
      onDragStart={(id) => {
        draggedSection.current = id
      }}
      onDragEnd={() => {
        draggedSection.current = null
      }}
      onDrop={(sourceId) => dropSection('skills', sourceId)}
      onMoveUp={() => moveSectionBy('skills', -1)}
      onMoveDown={() => moveSectionBy('skills', 1)}
    >
      <AccordionItem value="skills">
        <AccordionTrigger className="min-h-12 text-base">
          Skills
        </AccordionTrigger>
        <AccordionContent>
          <div className="flex flex-col gap-4 pt-3">
            {skills.fields.map((entry, index) => (
              <ResumeRepeatableItem
                key={entry.fieldKey}
                itemId={entry.fieldKey}
                itemRef={(element) => setItemRef(entry.fieldKey, element)}
                title={entry.groupName}
                index={index}
                itemCount={skills.fields.length}
                onDragStart={(id) => dragStart('skills', id)}
                onDragEnd={dragEnd}
                onDrop={(sourceId) =>
                  dropItem(
                    'skills',
                    entry.fieldKey,
                    sourceId,
                    skills.fields,
                    skills.move,
                  )
                }
                onMoveUp={() =>
                  moveToIndex(skills.fields, index, index - 1, skills.move)
                }
                onMoveDown={() =>
                  moveToIndex(skills.fields, index, index + 1, skills.move)
                }
                onRemove={() => skills.remove(index)}
              >
                <ResumeTextField
                  label="Group name"
                  name={`skills.${index}.groupName`}
                  register={register}
                  placeholder="Technical skills"
                />
                <StringListField
                  control={control}
                  name={`skills.${index}.items`}
                  label="Skills"
                  placeholder="Add a skill"
                />
              </ResumeRepeatableItem>
            ))}
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="min-h-10 w-fit"
              onClick={() =>
                skills.append({
                  id: crypto.randomUUID(),
                  groupName: '',
                  items: [],
                })
              }
            >
              <FaPlus aria-hidden="true" data-icon="inline-start" />
              Add skill group
            </Button>
          </div>
        </AccordionContent>
      </AccordionItem>
    </ResumeEditorSection>,

    <ResumeEditorSection
      key="certifications"
      sectionId="certifications"
      sectionRef={(element) => setSectionRef('certifications', element)}
      title={resumeSectionTitles.certifications}
      index={sectionOrder.indexOf('certifications')}
      itemCount={sectionOrder.length}
      onDragStart={(id) => {
        draggedSection.current = id
      }}
      onDragEnd={() => {
        draggedSection.current = null
      }}
      onDrop={(sourceId) => dropSection('certifications', sourceId)}
      onMoveUp={() => moveSectionBy('certifications', -1)}
      onMoveDown={() => moveSectionBy('certifications', 1)}
    >
      <AccordionItem value="certifications">
        <AccordionTrigger className="min-h-12 text-base">
          Certifications
        </AccordionTrigger>
        <AccordionContent>
          <div className="flex flex-col gap-4 pt-3">
            {certifications.fields.map((entry, index) => (
              <ResumeRepeatableItem
                key={entry.fieldKey}
                itemId={entry.fieldKey}
                itemRef={(element) => setItemRef(entry.fieldKey, element)}
                title={entry.name}
                index={index}
                itemCount={certifications.fields.length}
                onDragStart={(id) => dragStart('certifications', id)}
                onDragEnd={dragEnd}
                onDrop={(sourceId) =>
                  dropItem(
                    'certifications',
                    entry.fieldKey,
                    sourceId,
                    certifications.fields,
                    certifications.move,
                  )
                }
                onMoveUp={() =>
                  moveToIndex(
                    certifications.fields,
                    index,
                    index - 1,
                    certifications.move,
                  )
                }
                onMoveDown={() =>
                  moveToIndex(
                    certifications.fields,
                    index,
                    index + 1,
                    certifications.move,
                  )
                }
                onRemove={() => certifications.remove(index)}
              >
                <FieldGroup className="grid gap-4 sm:grid-cols-2">
                  <ResumeTextField
                    label="Certification name"
                    name={`certifications.${index}.name`}
                    register={register}
                  />
                  <ResumeTextField
                    label="Issuer"
                    name={`certifications.${index}.issuer`}
                    register={register}
                  />
                  <ResumeTextField
                    label="Date"
                    name={`certifications.${index}.date`}
                    register={register}
                  />
                  <ResumeTextField
                    label="Credential URL"
                    name={`certifications.${index}.url`}
                    type="url"
                    register={register}
                    placeholder="https://"
                  />
                </FieldGroup>
              </ResumeRepeatableItem>
            ))}
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="min-h-10 w-fit"
              onClick={() =>
                certifications.append({
                  id: crypto.randomUUID(),
                  name: '',
                  issuer: '',
                  date: '',
                  url: '',
                })
              }
            >
              <FaPlus aria-hidden="true" data-icon="inline-start" />
              Add certification
            </Button>
          </div>
        </AccordionContent>
      </AccordionItem>
    </ResumeEditorSection>,
  ]

  const sectionNodesById = new Map(
    Children.toArray(sectionNodes)
      .slice(1)
      .filter((node): node is ReactElement<{ sectionId: ResumeSectionId }> =>
        isValidElement<{ sectionId: ResumeSectionId }>(node),
      )
      .map((node) => [node.props.sectionId, node] as const),
  )

  return (
    <Accordion multiple defaultValue={['basics']}>
      {Children.toArray(sectionNodes)[0]}
      {sectionOrder.map((sectionId) => sectionNodesById.get(sectionId))}
    </Accordion>
  )
}
