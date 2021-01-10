import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import {NgbDatepickerModule} from '@ng-bootstrap/ng-bootstrap';
import { NgSelectModule } from '@ng-select/ng-select';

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
        NgbDatepickerModule,
        NgSelectModule
    ],
    exports: [
        FormInputsComponent,
        ButtonComponent,
    ],
})
export class SharedModule { }
