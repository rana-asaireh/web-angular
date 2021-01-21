import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { InputBase } from '../../../../shared/components/form-inputs/input-base';
import { InputsGeneratorService } from '../../../../shared/components/form-inputs/services/inputs-generator.service';
import { TextBox } from '../../../../shared/components/form-inputs/components/text-box/text-box';

@Component({
    selector: 'hyr-form-top-section',
    templateUrl: './form-top-section.component.html',
    styleUrls: ['./form-top-section.component.scss']
})
export class FormTopSectionComponent implements OnInit {
    // @Output() formSubmitted = new EventEmitter<any>();
    // form: FormGroup = new FormGroup({});
    @Input() formGroup: FormGroup = new FormGroup({});
    @Input() evaluationName: InputBase<string>;
    @Input() weights: InputBase<any>[] = [];
    // evaluationName: InputBase<string> = new TextBox({
    //     key: 'evaluationName',
    //     label: 'evaluation_form.name_interview_evaluation_form',
    //     placeholder: 'evaluation_form.enter_evaluation_name'
    // });

    constructor() {
        this.evaluationName = {
            value: '',
            controlType: '',
            key: '',
            label: '',
            placeholder: '',
            validation: {},
            type: '',
            options: [],
            config: {},
        };
    }

    ngOnInit(): void {
        // this.form = this.inputsGenerator.generateFormGroup([this.evaluationName, ...this.weights]);
    }

}
