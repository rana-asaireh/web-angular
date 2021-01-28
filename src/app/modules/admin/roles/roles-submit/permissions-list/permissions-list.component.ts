import { Component, EventEmitter, Input, OnChanges, OnInit, Output } from '@angular/core';
import { AbstractControl, FormArray, FormBuilder, FormControl, FormGroup } from '@angular/forms';
import { Checkbox } from 'src/app/shared/components/form-inputs/components/checkbox/checkbox';
import { InputsGeneratorService } from 'src/app/shared/components/form-inputs/services/inputs-generator.service';
import { RolesService } from '../../services/roles.service';

@Component({
	selector: 'hyr-permissions-list',
	templateUrl: './permissions-list.component.html',
	styleUrls: ['./permissions-list.component.scss'],
})
export class PermissionsListComponent implements OnInit {
	@Input() formGroup: FormGroup = new FormGroup({});
	@Input() selectedCategory = 0;
	@Output() categoryClicked = new EventEmitter<any>();
	@Input() categoriesList = [];
	@Input() permissionsList = [];
	categoriesInputs = [];
	catItem: any;
	checkBox = new Checkbox({
		key: 'perm._id',
		label: `settings.roles.${'perm.name'}`,
		value: false,
		config: {
			hideTopLabel: true,
			isCard: true,
		},
	});
	active = 0;
	controls: any;
	forms: any = {};
	constructor(
		private inputsGenerator: InputsGeneratorService,
		private fb: FormBuilder,
		private rolesService: RolesService,
	) {}
    ngOnChanges(): void {
   
      

    }
	ngOnInit(): void {
  
		this.rolesService.getPermissions().subscribe((result: any) => {
			result.map((category: any, catIndex: number) => {
				this.addCategory(this.newCategory(category.key));
				category.permissions.map((permission: any) => {
					this.addPermission(
						catIndex,
						this.newPermission(permission._id, this.inputsGenerator.generateFormControl(new Checkbox({
              key: permission._id,
              label: `settings.roles.${permission.name}`,
              value: false,
              config: {
                hideTopLabel: true,
                isCard: true,
              },
            }))),
					);
				});
      });
      this.controls = result.map((item: any) => {
        return item?.permissions?.map((perm: any) => {
          return new Checkbox({
            key: perm._id,
            label: `settings.roles.${perm.name}`,
            value: false,
            config: {
              hideTopLabel: true,
              isCard: true,
            },
          })
        });
      })

      this.categoriesList = result.map((item: any) => {
        return new Checkbox({
          key: item.key,
          label: `settings.roles.${item.label}`,
          value: false,
          config: {
            hideTopLabel: true,
            isCard: true,
            icon: 'vpn_key'
          },
        })
      })
      this.categories().controls.forEach((category: FormGroup) => {
        category.controls.permissions.controls.map((permission: any) => {
          if (this.permissionsList.indexOf(permission.get('permission').value) > -1) {
            permission.get("checked").patchValue(true);
            category.controls.checked.patchValue(true)
  
          }
 
        })
      })
		});

  }
  ngAfterContentInit(): void {
    
  }
	categories(): FormArray {
		return this.formGroup.get('categories') as FormArray;
	}
	newCategory(id: string): FormGroup {
		return this.fb.group({
			id: (`${id}`),
			checked: false,
			permissions: this.fb.array([]),
		});
	}

	addCategory(category: FormGroup): void {
		this.categories().push(category);
	}
	newPermission(key: string, checked: FormControl): FormGroup {
		return this.fb.group({
			permission: key,
			checked,
		});
	}
	addPermission(catIndex: number, permission: FormGroup): void {
		this.permissions(catIndex).push(permission);
	}

	permissions(catIndex: number): FormArray {
		return this.categories().at(catIndex).get('permissions') as FormArray;
	}

	permission(catIndex: number, perIndex: number): FormGroup {
		return this.permissions(catIndex).at(perIndex) as FormGroup;
	}

  getCategory(index: number): FormGroup {
		return this.categories().controls[index] as FormGroup;
	}
	getCategoryItem(index: number, perIndex: number): FormGroup {
		return this.permissions(index).controls[perIndex] as FormGroup;
	}
	checkboxUpdated(event: any, formControl: AbstractControl): void {
    const targetFC = formControl.get('checked')
    let con = false;
    formControl.get("permissions")?.value?.map((permission: any) => {
      con = con || permission?.checked;
    })
    targetFC?.patchValue(con)
    if (event) {
      this.categoryClicked.emit({ event, formControl });

    }
	}
}
