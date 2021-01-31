import { Component, EventEmitter, Input, OnChanges, OnInit, Output } from '@angular/core';
import { FormArray, FormBuilder, FormControl, FormGroup } from '@angular/forms';
import { InputBase } from '../../../../../shared/components/form-inputs/input-base';
import { TextBox } from '../../../../../shared/components/form-inputs/components/text-box/text-box';
import { InputsGeneratorService } from '../../../../../shared/components/form-inputs/services/inputs-generator.service';
import { Counter } from '../../../../../shared/components/form-inputs/components/counter/counter';
import { OrgStructure } from '../../../../../shared/models/org-structure';
import { ALERT_TYPES } from '../../../../../shared/components/alert/alert.component';

@Component({
    selector: 'hyr-submit-org-structure-form',
    templateUrl: './submit-org-structure-form.component.html',
    styleUrls: ['./submit-org-structure-form.component.scss']
})
export class SubmitOrgStructureFormComponent implements OnInit, OnChanges {
    formGroup: FormGroup = new FormGroup({});
    @Output() formSubmitted = new EventEmitter<any>();
    criteriaFormsList = {name: '', categories: [] as any};
    @Input() alertType = ALERT_TYPES.SUCCESS;
    @Input() isLoading = false;
    @Input() errorMsg = '';
    @Input() successMsg = '';
    @Input() action = 'create';
    @Input() orgItemDetails: OrgStructure = {
        name: '',
        levels: [],
    };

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

    levelName: InputBase<string> = new TextBox({
        key: 'levelName',
        label: '',
        value: '',
        placeholder: 'Level Name',
        validation: {
            required: true
        },
        config: {
            hideTopLabel: true
        }
    });

    constructor(private inputsGenerator: InputsGeneratorService, private fb: FormBuilder) { }

    ngOnInit(): void {
    }

    ngOnChanges(): void {
        this.formGroup.addControl('name', this.inputsGenerator.generateFormControl(this.name));
        this.formGroup.addControl('orgLevelsCounter', this.inputsGenerator.generateFormControl(this.orgLevelsCounter));

        // generate and populate update form when evaluationFormDetails available
        if (this.action === 'update') {
            this.populateOrgStructureFormData();
        }
        else {
            this.formGroup.addControl('levels', new FormArray([
                new FormGroup({
                    name: this.inputsGenerator.generateFormControl(this.levelName)
                })
            ]))
        }
    }

    get levels(): FormArray {
        return this.formGroup.get('levels') as FormArray;
    }

    levelGroup(index: number): FormGroup {
        return this.levels.controls[index] as FormGroup;
    }

    // build and populate update form with data
    populateOrgStructureFormData(): void {
        if (this.orgItemDetails.levels) {

            this.formGroup = this.fb.group(
                {
                    name: new FormControl(this.orgItemDetails.name),
                    orgLevelsCounter: this.inputsGenerator.generateFormControl(this.orgLevelsCounter),
                    levels: this.fb.array(this.orgItemDetails.levels.map(() => {
                        return new FormGroup({
                            name: this.inputsGenerator.generateFormControl(this.name)
                        })
                    }))
                })

            this.formGroup.controls.orgLevelsCounter.patchValue(this.levels.length);
           this.levels.patchValue(this.orgItemDetails.levels)
        }
    }

    addLevel(): void {
        this.levels.push(new FormGroup({
            name: this.inputsGenerator.generateFormControl(this.levelName)
        }));
        this.formGroup.controls.orgLevelsCounter.patchValue(this.levels.length);
    }

    removeLastLevel(): void {
        this.levels.removeAt(this.levels.length - 1);
    }

    onSubmit(): void {
        this.formGroup.value.levels.map((level: any, index:number) => {
            level.order = index + 1;
        })
        this.formGroup.value.main = false;
        this.formSubmitted.emit(this.formGroup.value);
    }
}
