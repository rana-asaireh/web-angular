import { Component, EventEmitter, Input, OnChanges, OnInit, Output } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { InputsGeneratorService } from '../../../../../shared/components/form-inputs/services/inputs-generator.service';
import { CategoriesService } from '../select-category/categories.service';
import { ALERT_TYPES } from '../../../../../shared/components/alert/alert.component';

@Component({
    selector: 'hyr-submit-evaluation-form',
    templateUrl: './submit-evaluation-form.component.html',
    styleUrls: ['./submit-evaluation-form.component.scss']
})
export class SubmitEvaluationFormComponent implements OnInit, OnChanges {
    formGroup: FormGroup = new FormGroup({});
    @Output() formSubmitted = new EventEmitter<any>();
    criteriaFormsList = {name: '', categories: [] as any};
    alertType = ALERT_TYPES.SUCCESS;
    @Input() isLoading = false;
    @Input() errorMsg = '';
    @Input() successMsg = '';
    @Input() action = 'create';
    @Input() evaluationFormDetails = {name: '', categories: []};
    categoriesList = [];
    criteriaNamesList: string[];

    constructor(
        private inputsGenerator: InputsGeneratorService,
        private fb: FormBuilder,
        private categoriesService: CategoriesService) {
        this.criteriaNamesList = [];
    }

    removeSpaces(name: string): string {
        if (name) {
            return name.replace(/ /g,'')
        }
        return '';
    }

    // add new category locally
    addNewCategory(categoryName: string): void {
        this.categoriesService.addNewCategory(this.categoriesList, categoryName).subscribe(
            data => {
                this.categoriesList = data;
                // activate the new custom checkbox
                document?.getElementById(this.removeSpaces(categoryName))?.click();
            },
            () => {
            }
        )
    }

    // get categories list
    getCategories(): void {
        this.categoriesService.getCategories().subscribe(
            data => {
                this.categoriesList = data;
                console.log(this.categoriesList)
            },
            () => {
            }
        )
    }

    get criteriaForms(): any {
        return this.formGroup.get('criteriaForms') as FormGroup;
    }

    categoryClicked(event: any): void {

        if (event.control.value) {
            // add new criteria form to the list
            this.criteriaFormsList.categories.push({_id: this.removeSpaces(event.input.key), name: event.input.label});
        }
        else {
            // todo:: show alert on remove category
            // remove criteria form from the list
            const index = this.criteriaFormsList.categories.findIndex((element: any) => {
                return  this.removeSpaces(element?.name) === this.removeSpaces(event.input.key);
            })

            this.criteriaFormsList.categories.splice(index, 1);
            this.evaluationFormDetails.categories.splice(index, 1);
            this.criteriaForms.removeControl(event.input.key);
        }
    }

    ngOnInit(): void {
        this.getCategories();
    }

    ngOnChanges(): void {

        // for update case
        this.criteriaFormsList.categories = this.evaluationFormDetails.categories.map((criteriaForm: any) => {
            return {
                _id: this.removeSpaces(criteriaForm.name),
                name: criteriaForm.name
            }
        })
    }

    generateEvaluationFormPayload() : any {
        const criteriaListArray:any = [];
        const criteriaItems = Object.entries(this.formGroup.value.criteriaForms);

        for (const [key] of criteriaItems) {
            criteriaListArray.push(this.formGroup.value.criteriaForms[key]);
        }
        // for (const key in criteriaItems) {
        //     console.log(key)
        //    // criteriaListArray.push(this.formGroup.value.criteriaForms[key]);
        // }

        let totalCount = 0;
        criteriaListArray.map((criteriaForm: any) => {
            totalCount =   totalCount + parseInt(criteriaForm.totalCriteriaWeight, 0);
        })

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
        this.errorMsg = '';
        this.successMsg = '';

        if (this.generateEvaluationFormPayload().msg === 'totalShouldBeLessThan100') {
            this.alertType = ALERT_TYPES.ERROR;
            this.errorMsg = 'settings.evaluation_form.total_weight_should_less_100';
        }
        else {
            this.alertType = ALERT_TYPES.SUCCESS;
            this.formSubmitted.emit(this.generateEvaluationFormPayload());
        }
    }
}
