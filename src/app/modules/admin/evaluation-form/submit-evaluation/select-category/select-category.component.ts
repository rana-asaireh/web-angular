import { Component, EventEmitter, Input, OnChanges, OnInit, Output } from '@angular/core';
import { InputsGeneratorService } from '../../../../../shared/components/form-inputs/services/inputs-generator.service';
import { FormBuilder, FormGroup } from '@angular/forms';

@Component({
    selector: 'hyr-select-category',
    templateUrl: './select-category.component.html',
    styleUrls: ['./select-category.component.scss']
})
export class SelectCategoryComponent implements OnInit, OnChanges {
    formGroup: FormGroup = new FormGroup({});
    @Output() categoryClicked = new EventEmitter<any>();
    @Output() addCategoryClicked = new EventEmitter<any>();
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

    addNewCategory(event: any): void {
        this.addCategoryClicked.emit(event);
    }

    onSubmit = () => {

    }
}
