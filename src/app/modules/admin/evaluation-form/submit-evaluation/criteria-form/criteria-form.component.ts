import { Component, EventEmitter, Input, OnChanges, OnInit, Output } from '@angular/core';
import { InputBase } from '../../../../../shared/components/form-inputs/input-base';
import { TextBox } from '../../../../../shared/components/form-inputs/components/text-box/text-box';
import { FormArray, FormBuilder, FormControl, FormGroup } from '@angular/forms';
import { InputsGeneratorService } from '../../../../../shared/components/form-inputs/services/inputs-generator.service';
import { Counter } from '../../../../../shared/components/form-inputs/components/counter/counter';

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
    @Input() evaluationFormDetails = {};
    @Input() action = 'create';
    totalCriteriaWeight: InputBase<string> = new TextBox({
        key: 'totalCriteriaWeight',
        label: 'evaluation_form.weight',
        placeholder: 'evaluation_form.weight',
        type: 'number',
        value: '33',
        validation: {
            required: true
        },
        config: {
            hideTopLabel: true
        }
    });
    criteriaCount = new Counter({
        key: 'criteriaCount',
        value: 1,
        label: '',
        validation: {
            required: true
        },
        config: {
            isReadOnly: true,
            hideTopLabel: true
        }
    })
    criteriaWeight: InputBase<string> = new TextBox({
        key: 'criteriaWeight',
        label: 'evaluation_form.weight',
        placeholder: 'evaluation_form.weight',
        type: 'number',
        validation: {
          required: true
        },
        config: {
            hideTopLabel: true
        }
    });
    criteriaName: InputBase<string> = new TextBox({
        key: 'criteria',
        label: '',
        placeholder: 'evaluation_form.criteria_name',
        validation: {
            required: true
        },
        config: {
            hideTopLabel: true
        }
    });

    constructor(private inputsGenerator: InputsGeneratorService, private fb: FormBuilder) {}

    ngOnInit(): void {
    }

    ngOnChanges(): void {
        this.formGroup.addControl('criteriaForms', new FormGroup({}))

        // generate and populate update form when evaluationFormDetails available
        if (this.action === 'update') {
            this.generateUpdateCriteriaForm();
        }
        else {
           this.generateCreateCriteriaForm();
        }
    }

    // get totalCriteriaWeight control for apply update
    get totalCriteriaWeightControl(): FormControl {
        console.log(this.criteriaForms)
        return this.criteriaForms.controls[this.criteriaFormItem._id].get('totalCriteriaWeight') as FormControl;
    }

    // get criteriaCount control for apply update
    // get criteriaCountControl(): FormControl {
    //     console.log(this.criteriaForms.controls[this.criteriaFormItem._id].get('criteriaCount'))
    //     return this.criteriaForms.controls[this.criteriaFormItem._id].get('criteriaCount') as FormControl;
    // }

    // get criteriaForms control
    get criteriaForms(): any {
        return this.formGroup.get('criteriaForms') as FormGroup;
    }

    // get criterias control
    get criterias(): any {
        return this.criteriaForms.controls[this.criteriaFormItem._id]?.get('criterias') as FormArray;
    }

    get criteriaListCount(): any {
        return this.criteriaForms.controls[this.criteriaFormItem._id].controls.criteriaCount as FormControl;
    }

    // will use this for default form for create
    generateCreateCriteriaForm(): void {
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
    }

    // build and populate update form with data
    generateUpdateCriteriaForm(): void {
        const index = this.evaluationFormDetails.categories.findIndex((element: any) => {
            return  element?._id === this.criteriaFormItem._id;
        })

        this.criteriaForms.addControl(this.criteriaFormItem._id,  this.fb.group(
            {
                name: new FormControl(this.criteriaFormItem.name),
                totalCriteriaWeight: this.inputsGenerator.generateFormControl(this.totalCriteriaWeight),
                criteriaCount: this.inputsGenerator.generateFormControl(this.criteriaCount),
                criterias: this.fb.array(this.evaluationFormDetails.categories[index].criteria.map(() => {
                    return new FormGroup({
                        name: this.inputsGenerator.generateFormControl(this.criteriaName),
                        weight: this.inputsGenerator.generateFormControl(this.criteriaWeight)
                    })
                }))
            }));

        this.totalCriteriaWeightControl.patchValue(this.evaluationFormDetails.categories[index].weight);
        this.criterias.patchValue(this.evaluationFormDetails.categories[index].criteria.map(
            (item: any) => {
                return {
                    name: item.display_name,
                    weight: item.weight
                }
            }
        ));
    }

    addCriteria(): void {
        this.criterias.push(new FormGroup({
            name: this.inputsGenerator.generateFormControl(this.criteriaName),
            weight: this.inputsGenerator.generateFormControl(this.criteriaWeight)
        }));
    }

    removeLatestCriteria(): void {
        if ((this.criterias.length - 1) > 1) {
            this.criterias.removeAt(this.criterias.length - 1);
        }
    }

    removeCriteria(index: number): void {
        if (this.criterias.length > 1) {
            this.criterias.removeAt(index);
            this.criteriaListCount?.setValue(this.criterias.length);
        }
    }
}
