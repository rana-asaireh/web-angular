import { Component, EventEmitter, Input, OnChanges, OnInit, Output } from '@angular/core';
import { FormArray, FormGroup } from '@angular/forms';
import { ALERT_TYPES } from '../../../../../shared/components/alert/alert.component';
import { InputBase } from '../../../../../shared/components/form-inputs/input-base';
import { TextBox } from '../../../../../shared/components/form-inputs/components/text-box/text-box';
import { InputsGeneratorService } from '../../../../../shared/components/form-inputs/services/inputs-generator.service';
import { Counter } from '../../../../../shared/components/form-inputs/components/counter/counter';

@Component({
    selector: 'hyr-submit-org-structure-form',
    templateUrl: './submit-org-structure-form.component.html',
    styleUrls: ['./submit-org-structure-form.component.scss']
})
export class SubmitOrgStructureFormComponent implements OnInit, OnChanges {
    formGroup: FormGroup = new FormGroup({});
    @Output() formSubmitted = new EventEmitter<any>();
    criteriaFormsList = {name: '', categories: [] as any};
    alertType = ALERT_TYPES.SUCCESS;
    @Input() isLoading = false;
    @Input() errorMsg = '';
    @Input() successMsg = '';
    @Input() action = 'create';

    name: InputBase<string> = new TextBox({
        key: 'name',
        label: 'settings.org_structure.name_of_org_structure',
        placeholder: 'settings.org_structure.enter_org_name',
        validation: {
            required: true
        }
    });
    orgLevelsCounter = new Counter({
        key: 'orgLevelsCounter',
        value: 1,
        label: 'settings.org_structure.num_of_levels',
        validation: {
            required: true
        },
        config: {
            isReadOnly: true
        }
    })
    // levelsGroup = new Counter({
    //     key: 'levelsGroup',
    //     value: 1,
    //     label: '',
    //     validation: {
    //         required: true
    //     },
    //     config: {
    //         hideTopLabel: true
    //     }
    // })

    levelName: InputBase<string> = new TextBox({
        key: 'levelName',
        label: '',
        placeholder: 'Level Name',
        validation: {
            required: true
        },
        config: {
            hideTopLabel: true
        }
    });

    constructor(private inputsGenerator: InputsGeneratorService) { }

    ngOnInit(): void {
    }

    ngOnChanges(): void {
        this.formGroup.addControl('name', this.inputsGenerator.generateFormControl(this.name));
        this.formGroup.addControl('orgLevelsCounter', this.inputsGenerator.generateFormControl(this.orgLevelsCounter));
        this.formGroup.addControl('levels', new FormArray([
            new FormGroup({
                name: this.inputsGenerator.generateFormControl(this.levelName)
            })
        ]))
    }

    // get criteriaForms control
    get levels(): FormArray {
        return this.formGroup.get('levels') as FormArray;
    }

    addLevel(): void {
        this.levels.push(new FormGroup({
            name: this.inputsGenerator.generateFormControl(this.levelName)
        }));
    }

    removeLastLevel(): void {
        this.levels.removeAt(this.levels.length - 1);
    }

    onSubmit(): void {
        this.formGroup.value.levels.map((level: any, index:number) => {
            level.order = index + 1;
        })

        this.formSubmitted.emit(this.formGroup.value);
        console.log(this.formGroup.value)
    }
}
