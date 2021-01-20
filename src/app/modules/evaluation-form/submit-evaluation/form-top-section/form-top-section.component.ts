import { Component, EventEmitter, OnInit, Output } from '@angular/core';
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
    @Output() formSubmitted = new EventEmitter<any>();
    form: FormGroup = new FormGroup({});

    evaluationName: InputBase<string> = new TextBox({
        key: 'evaluationName',
        label: 'evaluation_form.name_interview_evaluation_form',
        placeholder: 'evaluation_form.enter_evaluation_name'
    });

    weights: InputBase<string | boolean>[] = [
        new TextBox({
            key: 'excellent',
            label: 'evaluation_form.excellent',
            config: {
                isReadOnly: true,
                hideTopLabel: true,
                addonLabel:'100%'
            }
        }),
        new TextBox({
            key: 'good',
            label: 'evaluation_form.good',
            config: {
                isReadOnly: true,
                hideTopLabel: true,
                addonLabel:'75%'
            }
        }),
        new TextBox({
            key: 'fair',
            label: 'evaluation_form.fair',
            config: {
                isReadOnly: true,
                hideTopLabel: true,
                addonLabel:'50%'
            }
        }),
        new TextBox({
            key: 'poor',
            label: 'evaluation_form.poor',
            config: {
                isReadOnly: true,
                hideTopLabel: true,
                addonLabel:'25%'
            }
        })
    ]
    constructor(private inputsGenerator: InputsGeneratorService) { }

    ngOnInit(): void {
        this.form = this.inputsGenerator.generateFormGroup([this.evaluationName, ...this.weights]);
    }

}
