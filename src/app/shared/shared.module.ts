import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ReactiveFormsModule } from '@angular/forms';
import {
    TextBoxComponent,
    TextareaComponent,
    DropdownComponent,
    RadioComponent,
    CheckboxComponent,
    DatepickerComponent,
    ButtonComponent,
    FormInputsComponent } from './components/form-inputs';

const components = [
    TextBoxComponent,
    DropdownComponent,
    RadioComponent,
    CheckboxComponent,
    TextareaComponent,
    DatepickerComponent,
    ButtonComponent,
    FormInputsComponent
];

@NgModule({
    declarations: components,
    imports: [
        CommonModule,
        FormsModule,
        ReactiveFormsModule,
    ],
    exports: [
        FormInputsComponent,
        ButtonComponent,
    ],
})
export class SharedModule { }
