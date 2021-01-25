import { Component, EventEmitter, Input, OnChanges, OnInit, Output } from '@angular/core';
import { InputsGeneratorService } from '../../../../../shared/components/form-inputs/services/inputs-generator.service';
import { FormArray, FormBuilder, FormGroup } from '@angular/forms';
import { Checkbox } from '../../../../../shared/components/form-inputs/components/checkbox/checkbox';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { CategoriesService } from './categories.service';

@Component({
    selector: 'hyr-select-category',
    templateUrl: './select-category.component.html',
    styleUrls: ['./select-category.component.scss']
})
export class SelectCategoryComponent implements OnInit, OnChanges {
    formGroup: FormGroup = new FormGroup({});
    @Output() categoryClicked = new EventEmitter<any>();
    @Output() addCategoryClicked = new EventEmitter<any>();
    @Input() categoriesList = [];
    @Input() preselectedCategories:any = [];

    constructor(private inputsGenerator: InputsGeneratorService,
                private fb: FormBuilder,
                private categoriesService: CategoriesService,
                public modalService: NgbModal) {}

    ngOnInit(): void {
    }


    // get index of criteria form name in categoriesList [update action]
    getItemIndex(keyName: string): number {
        return this.categoriesList.findIndex((element: any) => {
            return  element.key === keyName;
        })
    }

    removeSpaces(name: string): string {
        if (name) {
            return name.replace(/ /g,'')
        }
        return '';
    }

    ngOnChanges(): void {

        this.formGroup = this.fb.group({
            list: this.fb.array([])
        });

        // in update case
        if (this.categoriesList.length) {
            // todo:: this chould be destruct when backend ready
            // add the additional custom criteria forms names to main categories list
            this.preselectedCategories[0].map((item = {_id: '', name: ''}) => {
                // get index of criteria form name in categoriesList  and if not exist will add it to main cat
                if (this.getItemIndex(this.removeSpaces(item.name)) < 0) {
                    this.categoriesService.addNewCategory(this.categoriesList, this.removeSpaces(item.name)).subscribe(
                        data => {
                            this.categoriesList = data;
                        },
                        () => {
                        }
                    )
                }
            })
        }

        // generate array of the categories that should bew  preselected for update action
        const preselectedCategoriesNames = this.preselectedCategories[0].map((item = {_id: '', name: ''}) => {
            return this.removeSpaces(item.name)
        })

        this.categoriesList.map((category: Checkbox) => {
            // select item if already selected in criteria forms list [update action]
            if (preselectedCategoriesNames.includes(category.key)) {
               category.value = true;
            }

            this.categoryListArrayForm.push(new FormGroup({
                name: this.inputsGenerator.generateFormControl(category)
            }))
        });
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

    openAddCategoryModal(content: any): void {
        this.modalService.open(content, {ariaLabelledBy: 'modal-basic-title'}).result.then(() => {
        }, () => {});
    }

    addNewCategory(categoryName: string): void {
        this.categoryListArrayForm.push(new FormGroup({
            name: this.inputsGenerator.generateFormControl(new Checkbox({
                key: this.removeSpaces(categoryName),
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
