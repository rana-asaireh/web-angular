import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { InputsGeneratorService } from '../../../../shared/components/form-inputs/services/inputs-generator.service';
import { InputBase } from '../../../../shared/components/form-inputs/input-base';
import { TextBox } from '../../../../shared/components/form-inputs/components/text-box/text-box';
import { Counter } from '../../../../shared/components/form-inputs/components/counter/counter';
import { CategoriesService } from '../select-category/categories.service';

@Component({
    selector: 'hyr-submit-evaluation-form',
    templateUrl: './submit-evaluation-form.component.html',
    styleUrls: ['./submit-evaluation-form.component.scss']
})
export class SubmitEvaluationFormComponent implements OnInit {
    formGroup: FormGroup = new FormGroup({});
    @Output() formSubmitted = new EventEmitter<any>();
    criteriaFormsList = {name: '', categories: [] as any};
    @Input() isLoading = false;
    @Input() errorMsg = '';
    categoriesList = [];
    constructor(
        private inputsGenerator: InputsGeneratorService,
        private fb: FormBuilder,
        private categoriesService: CategoriesService) {}


    totalCriteriaWeight: InputBase<string> = new TextBox({
        key: 'weight',
        label: '',
        placeholder: 'evaluation_form.weight',
        config: {
            hideTopLabel: true
        }
    });

    // get categories list
    getCategories(): void {
        this.categoriesService.getCategories().subscribe(
            data => {
               this.categoriesList = data;
            },
            error => {
                console.log(error)
            }
        )
    }

    get criteriaForms(): any {
        return this.formGroup.get('criteriaForms') as FormGroup;
    }

    categoryClicked(event: any): void {
        if (event.control.value) {
            // add new criteria form to the list
            this.criteriaFormsList.categories.push({_id: event.input.key, name: event.input.label});
        }
        else {
            console.log("removed")
            // remove criteria form from the list
            const index = this.criteriaFormsList.categories.findIndex((element: any) => {
               return  element?._id === event.input.key;
            })
            this.criteriaFormsList.categories.splice(index, 1);
            this.criteriaForms.removeControl(event.input.key);
        }
    }

    ngOnInit(): void {
        this.getCategories();
    }

    generateEvaluationFormPayload() : any {
        const criteriaListArray:any = [];
        for (const key in this.formGroup.value.criteriaForms) {
            criteriaListArray.push(this.formGroup.value.criteriaForms[key]);
        }

        let totalCount = 0;
        criteriaListArray.map((criteriaForm: any) => {
            console.log(typeof criteriaForm.totalCriteriaWeight)
            totalCount =   totalCount + parseInt(criteriaForm.totalCriteriaWeight, 0);
        })
        console.log(totalCount)
        if (totalCount <= 100) {
            return  {
                name: this.formGroup.value.evaluationName,
                categories: criteriaListArray.map((criteriaForm: any) => {
                    return {
                        name: criteriaForm.name,
                        weight: criteriaForm.totalCriteriaWeight,
                        criteria: criteriaForm.criterias.map((item: any) => {
                            return {
                                display_name: item.name,
                                weight: item.weight
                            }
                        })
                    }
                })
            }
        }
        return {'msg' : 'totalShouldBeLessThan100'}
    }
    onSubmit() :void {

        // todo:: should check validity before submit
        this.formSubmitted.emit(this.generateEvaluationFormPayload());
        console.log(this.generateEvaluationFormPayload())
    }
}
