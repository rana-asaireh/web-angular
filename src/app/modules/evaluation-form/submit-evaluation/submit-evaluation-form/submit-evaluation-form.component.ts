import { Component, OnInit } from '@angular/core';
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
    categoriesList = [];
    criteriaFormsList = {name: '', categories: [] as any};
    constructor(
        private inputsGenerator: InputsGeneratorService,
        private fb: FormBuilder,
        private categoriesService: CategoriesService) {}

    // top section evaluation name
    evaluationName: InputBase<string> = new TextBox({
        key: 'evaluationName',
        label: 'evaluation_form.name_interview_evaluation_form',
        placeholder: 'evaluation_form.enter_evaluation_name'
    });

    // top section weights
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

    totalCriteriaWeight: InputBase<string> = new TextBox({
        key: 'weight',
        label: 'evaluation_form.weight',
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

    categoryClicked(event: any): void {
        if (event.control.value) {
            // add new criteria form to the list
            this.criteriaFormsList.categories.push({_id: event.input.key, name: event.input.label});
        }
        else {
            // remove criteria form from the list
            const index = this.criteriaFormsList.categories.findIndex((element: any) => {
               return  element?._id === event.input.key;
            })
            this.criteriaFormsList.categories.splice(index, 1);
        }
    }

    ngOnInit(): void {
        this.getCategories();
        this.formGroup = this.inputsGenerator.generateFormGroup([this.evaluationName, ...this.weights])
    }

    onSubmit() :void {
        console.log(this.formGroup.controls)
        console.log(this.formGroup.value)
    }
}
