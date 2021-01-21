import { Component, EventEmitter, Input, OnChanges, OnInit, Output } from '@angular/core';
import { InputBase } from '../../../../shared/components/form-inputs/input-base';
import { InputsGeneratorService } from '../../../../shared/components/form-inputs/services/inputs-generator.service';
import { FormArray, FormBuilder, FormGroup } from '@angular/forms';
import { Checkbox } from '../../../../shared/components/form-inputs/components/checkbox/checkbox';
import { CategoriesService } from './categories.service';

@Component({
    selector: 'hyr-select-category',
    templateUrl: './select-category.component.html',
    styleUrls: ['./select-category.component.scss']
})
export class SelectCategoryComponent implements OnInit, OnChanges {
    formGroup: FormGroup = new FormGroup({});
    @Output() categoryClicked = new EventEmitter<any>();
    @Input() categoriesList = []

    constructor(private inputsGenerator: InputsGeneratorService, private fb: FormBuilder) { }

    ngOnInit(): void {
    }

    ngOnChanges(): void {
        this.formGroup = this.inputsGenerator.generateFormGroup(this.categoriesList);
    }

    categoryItemClicked(event: any): void {
        this.categoryClicked.emit(event);
    }

    onSubmit = () => {

    }
}
