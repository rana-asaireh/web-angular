import { Component, EventEmitter, OnInit, Output } from '@angular/core';
import { InputBase } from '../../../../shared/components/form-inputs/input-base';
import { TextBox } from '../../../../shared/components/form-inputs/components/text-box/text-box';
import { FormArray, FormBuilder, FormGroup } from '@angular/forms';
import { InputsGeneratorService } from '../../../../shared/components/form-inputs/services/inputs-generator.service';
import { Counter } from '../../../../shared/components/form-inputs/components/counter/counter';

@Component({
    selector: 'hyr-criteria-form',
    templateUrl: './criteria-form.component.html',
    styleUrls: ['./criteria-form.component.scss']
})
export class CriteriaFormComponent implements OnInit {
    @Output() formSubmitted = new EventEmitter<any>();
    form: FormGroup = new FormGroup({});

    totalCriteriaWeight: InputBase<string> = new TextBox({
        key: 'weight',
        label: 'evaluation_form.weight',
        placeholder: 'evaluation_form.weight',
        config: {
            hideTopLabel: true
        }
    });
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
        validation:{
            required: true,
            min:5,
        },
        config: {
            hideTopLabel: true
        }
    });
    criteriaNumber: InputBase<number> = new Counter({
        key: 'criteriaNumber',
        value: 1,
        label: '',
        config: {
            isReadOnly: true,
            hideTopLabel: true
        }
    });
    criteriaFormGroup = new FormGroup({
        name: this.inputsGenerator.generateFormControl(this.criteriaName),
        weight: this.inputsGenerator.generateFormControl(this.criteriaWeight)
    })
    criteriaForm = this.fb.group({
        criterias: this.fb.array([this.criteriaFormGroup])
    });

    constructor(private inputsGenerator: InputsGeneratorService, private fb: FormBuilder) {}

    ngOnInit(): void {
        this.form = this.inputsGenerator.generateFormGroup([this.totalCriteriaWeight, this.criteriaNumber]);
    }

    get criterias(): any {
        return this.criteriaForm.get('criterias') as FormArray;
    }

    addAlias(): void {
        this.criterias.push(this.criteriaFormGroup);
    }

    removeLatestCriteria(): void {
       this.criterias.removeAt(0);
    }

    removeCriteria(index: number): void {
       this.criterias.removeAt(index);
    }

    onSubmit(): void {
        console.log(this.criteriaForm.controls);
    }

    getValues = () => {
        console.log(this.criteriaForm.valid);
        console.log(this.criteriaForm.value);
        console.log(this.criteriaForm.controls);
    }
}
