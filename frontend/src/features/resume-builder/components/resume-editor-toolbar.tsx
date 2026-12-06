import { Controller } from 'react-hook-form'
import type { Control, UseFormRegister } from 'react-hook-form'
import { FaBars } from 'react-icons/fa6'

import { Button } from '#/components/ui/button'
import { Field, FieldGroup, FieldLabel } from '#/components/ui/field'
import { Input } from '#/components/ui/input'
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '#/components/ui/sheet'
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '#/components/ui/select'
import { resumeFontFamilies } from '../font-families'
import type { ResumeData } from '../schema/resume-data'
import { BsLayoutSidebarInsetReverse } from 'react-icons/bs'

type ResumeEditorToolbarProps = {
  control: Control<ResumeData>
  register: UseFormRegister<ResumeData>
}

export function ResumeEditorToolbar({
  control,
  register,
}: ResumeEditorToolbarProps) {
  return (
    <Sheet>
      <SheetTrigger
        render={
          <Button
            type="button"
            variant="outline"
            size="icon-lg"
            className="min-h-11 min-w-11"
            aria-label="Open PDF settings"
          />
        }
      >
        <BsLayoutSidebarInsetReverse aria-hidden="true" />
      </SheetTrigger>
      <SheetContent side="right" className="overflow-y-auto">
        <SheetHeader className="px-6 pt-6 pb-0">
          <SheetTitle>PDF settings</SheetTitle>
          <SheetDescription>
            Choose the template and page styling for your resume.
          </SheetDescription>
        </SheetHeader>
        <div className="px-6 pb-6">
          <FieldGroup className="grid gap-4">
            <Field>
              <FieldLabel>Template</FieldLabel>
              <Controller
                control={control}
                name="settings.templateId"
                render={({ field }) => (
                  <Select value={field.value} onValueChange={field.onChange}>
                    <SelectTrigger
                      aria-label="PDF template"
                      className="h-10 w-full"
                    >
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectGroup>
                        <SelectItem value="classic">Classic</SelectItem>
                        <SelectItem value="modern">Modern</SelectItem>
                        <SelectItem value="compact">Compact</SelectItem>
                      </SelectGroup>
                    </SelectContent>
                  </Select>
                )}
              />
            </Field>
            <Field>
              <FieldLabel>Font</FieldLabel>
              <Controller
                control={control}
                name="settings.fontFamily"
                render={({ field }) => (
                  <Select value={field.value} onValueChange={field.onChange}>
                    <SelectTrigger
                      aria-label="PDF font"
                      className="h-10 w-full"
                    >
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectGroup>
                        {resumeFontFamilies.map((fontFamily) => (
                          <SelectItem key={fontFamily} value={fontFamily}>
                            {fontFamily}
                          </SelectItem>
                        ))}
                      </SelectGroup>
                    </SelectContent>
                  </Select>
                )}
              />
            </Field>
            <Field>
              <FieldLabel htmlFor="resume-accent-color">
                Accent color
              </FieldLabel>
              <Input
                {...register('settings.accentColor')}
                id="resume-accent-color"
                type="color"
                className="h-10 cursor-pointer p-1"
              />
            </Field>
            <Field>
              <FieldLabel htmlFor="resume-font-size">Font size</FieldLabel>
              <Input
                {...register('settings.fontSize', { valueAsNumber: true })}
                id="resume-font-size"
                type="number"
                min="8"
                max="14"
                step="0.5"
                className="h-10"
              />
            </Field>
            <Field>
              <FieldLabel>Page size</FieldLabel>
              <Controller
                control={control}
                name="settings.pageSize"
                render={({ field }) => (
                  <Select value={field.value} onValueChange={field.onChange}>
                    <SelectTrigger
                      aria-label="PDF page size"
                      className="h-10 w-full"
                    >
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectGroup>
                        <SelectItem value="A4">A4</SelectItem>
                        <SelectItem value="Letter">Letter</SelectItem>
                      </SelectGroup>
                    </SelectContent>
                  </Select>
                )}
              />
            </Field>
          </FieldGroup>
        </div>
      </SheetContent>
    </Sheet>
  )
}
