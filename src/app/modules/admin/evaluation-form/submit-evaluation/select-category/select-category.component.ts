import { Component, EventEmitter, Input, OnChanges, OnInit, Output } from '@angular/core';
import { InputsGeneratorService } from '../../../../../shared/components/form-inputs/services/inputs-generator.service';
import { FormArray, FormBuilder, FormGroup } from '@angular/forms';
import { Checkbox } from '../../../../../shared/components/form-inputs/components/checkbox/checkbox';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';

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
    catItem: any;
    constructor(private inputsGenerator: InputsGeneratorService,
                private fb: FormBuilder,
                public modalService: NgbModal) {}

    ngOnInit(): void {
    }

    ngOnChanges(): void {
        this.formGroup = this.fb.group({
            list: this.fb.array([new FormGroup({
                name: this.inputsGenerator.generateFormControl(this.catItem),
            })])
        });

        this.categoriesList.map((category) => {
            this.categoryListArrayForm.push(new FormGroup({
                name: this.inputsGenerator.generateFormControl(category)
            }))
        });
    }

    openAddCategoryModal(content: any): void {
        this.modalService.open(content, {ariaLabelledBy: 'modal-basic-title'}).result.then(() => {
        }, () => {});
    }

    // get list form array
    get categoryListArrayForm(): FormArray {
        return this.formGroup.get('list') as FormArray;
    }

    // get category item as form group from list group array
     getCategoryItem(index: number): FormGroup {
        return this.categoryListArrayForm.controls[index] as FormGroup;
    }
    
    categoryItemClicked(event: any): void {
        this.categoryClicked.emit(event);
    }

    addNewCategory(categoryName: string): void {
        this.categoryListArrayForm.push(new FormGroup({
            name: this.inputsGenerator.generateFormControl(new Checkbox({
                key: categoryName.replace(/ /g,''),
                label: categoryName,
                value: false,
                config: {
                    hideTopLabel: true,
                    isCard: true
                }}))
        }));

        this.addCategoryClicked.emit(categoryName);
        this.modalService.dismissAll()
    }
}
