import { Component, EventEmitter, OnInit, Output } from '@angular/core';
import { InputBase } from '../../../../shared/components/form-inputs/input-base';
import { InputsGeneratorService } from '../../../../shared/components/form-inputs/services/inputs-generator.service';
import { FormGroup } from '@angular/forms';
import { Checkbox } from '../../../../shared/components/form-inputs/components/checkbox/checkbox';

@Component({
    selector: 'hyr-select-category',
    templateUrl: './select-category.component.html',
    styleUrls: ['./select-category.component.scss']
})
export class SelectCategoryComponent implements OnInit {
    @Output() formSubmitted = new EventEmitter<any>();
    form: FormGroup = new FormGroup({});

    categoriesList: InputBase<string | boolean>[] = [
        new Checkbox({
            key: 'firstName',
            label: 'First name',
            value: false,
            config: {
                hideTopLabel: true,
                isCard: true
            }
        }),
        new Checkbox({
            key: 'firstName',
            label: 'First name',
            value: false,
            config: {
                hideTopLabel: true,
                isCard: true
            }
        }),
        new Checkbox({
            key: 'firstName',
            label: 'First name',
            value: false,
            config: {
                hideTopLabel: true,
                isCard: true
            }
        }),
        new Checkbox({
            key: 'firstName',
            label: 'First name',
            value: false,
            config: {
                hideTopLabel: true,
                isCard: true
            }
        })
    ]
    constructor(private inputsGenerator: InputsGeneratorService) { }

    ngOnInit(): void {
        this.form = this.inputsGenerator.generateFormGroup(this.categoriesList);
    }

    onSubmit = () => {

    }
}
