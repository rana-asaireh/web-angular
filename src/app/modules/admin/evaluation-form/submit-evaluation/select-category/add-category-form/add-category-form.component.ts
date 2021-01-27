import { Component, EventEmitter, OnInit, Output } from '@angular/core';
import { InputBase } from '../../../../../../shared/components/form-inputs/input-base';
import { TextBox } from '../../../../../../shared/components/form-inputs/components/text-box/text-box';
import { FormGroup } from '@angular/forms';
import { InputsGeneratorService } from '../../../../../../shared/components/form-inputs/services/inputs-generator.service';

@Component({
    selector: 'hyr-add-category-form',
    templateUrl: './add-category-form.component.html',
    styleUrls: ['./add-category-form.component.scss']
})
export class AddCategoryFormComponent implements OnInit {
    formGroup: FormGroup = new FormGroup({});
    constructor(private inputsGenerator: InputsGeneratorService) { }
    @Output() newCategoryAdded = new EventEmitter<any>();

    categoryName: InputBase<string> = new TextBox({
        key: 'categoryName',
        label: '',
        placeholder: 'settings.evaluation_form.category_name',
        validation: {
            required: true
        },
        config: {
            hideTopLabel: true
        }
    });

    addNewCategory(): void {
        if (this.formGroup.value) {
            this.newCategoryAdded.emit(this.formGroup.value.categoryName);
        }
    }

    ngOnInit(): void {
        this.formGroup.addControl('categoryName', this.inputsGenerator.generateFormControl(this.categoryName))
    }
}
