import { Component, EventEmitter, Input, OnChanges, OnInit, Output } from '@angular/core';
import { InputBase } from '../../../../shared/components/form-inputs/input-base';
import { TextBox } from '../../../../shared/components/form-inputs/components/text-box/text-box';
import { FormArray, FormBuilder, FormControl, FormGroup } from '@angular/forms';
import { InputsGeneratorService } from '../../../../shared/components/form-inputs/services/inputs-generator.service';
import { Counter } from '../../../../shared/components/form-inputs/components/counter/counter';

@Component({
    selector: 'hyr-criteria-form',
    templateUrl: './criteria-form.component.html',
    styleUrls: ['./criteria-form.component.scss']
})
export class CriteriaFormComponent implements OnInit, OnChanges {
    @Output() formSubmitted = new EventEmitter<any>();
    form: FormGroup = new FormGroup({});
    @Input() criteriaFormItem = {_id:'', name:''};
    @Input() formGroup: FormGroup = new FormGroup({ });

    totalCriteriaWeight: InputBase<string> = new TextBox({
        key: 'totalCriteriaWeight',
        label: 'evaluation_form.weight',
        placeholder: 'evaluation_form.weight',
        config: {
            hideTopLabel: true
        }
    });
    criteriaCount = new Counter({
        key: 'criteriaCount',
        value: 1,
        label: '',
        config: {
            isReadOnly: true,
            hideTopLabel: true
        }
    })
    criteriaWeight: InputBase<string> = new TextBox({
        key: 'criteriaWeight',
        label: 'evaluation_form.weight',
        placeholder: 'evaluation_form.weight',
        config: {
            hideTopLabel: true
        }
    });
    criteriaName: InputBase<string> = new TextBox({
        key: 'criteria',
        label: '',
        placeholder: 'evaluation_form.criteria_name',
        config: {
            hideTopLabel: true
        }
    });

    constructor(private inputsGenerator: InputsGeneratorService, private fb: FormBuilder) {}

    ngOnInit(): void {
    }

    ngOnChanges(): void {

        this.formGroup.addControl('criteriaForms', new FormGroup({}))
        this.criteriaForms.addControl(this.criteriaFormItem._id,  this.fb.group(
            {
                name: new FormControl(this.criteriaFormItem.name),
                totalCriteriaWeight: this.inputsGenerator.generateFormControl(this.totalCriteriaWeight),
                criteriaCount: this.inputsGenerator.generateFormControl(this.criteriaCount),
                criterias: this.fb.array([new FormGroup({
                    name: this.inputsGenerator.generateFormControl(this.criteriaName),
                    weight: this.inputsGenerator.generateFormControl(this.criteriaWeight)
                })])
            }));

        console.log(this.criteriaForms)
        console.log(this.formGroup.value)
    }

    get criteriaForms(): any {
        return this.formGroup.get('criteriaForms') as FormGroup;
    }
    get criterias(): any {
        return this.criteriaForms.controls[this.criteriaFormItem._id]?.get('criterias') as FormArray;
    }

    addAlias(): void {
        this.criterias.push(new FormGroup({
            name: this.inputsGenerator.generateFormControl(this.criteriaName),
            weight: this.inputsGenerator.generateFormControl(this.criteriaWeight)
        }));
    }

    removeLatestCriteria(): void {
        if (this.criterias.length > 1) {
            this.criterias.removeAt(0);
        }
    }

    removeCriteria(index: number): void {
        if (this.criterias.length > 1) {
            this.criterias.removeAt(index);
        }

        // update criteria count number when remove criteria
        this.formGroup?.get(`${this.criteriaFormItem._id}.criteriaCount`)?.setValue(this.criterias.length);
    }
}
