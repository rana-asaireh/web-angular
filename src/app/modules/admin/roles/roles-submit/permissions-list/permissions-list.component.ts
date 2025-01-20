import { InputBase } from '@shared/components/form-inputs/input-base';
import { Component, Input, OnInit } from '@angular/core';
import { AbstractControl, FormArray, FormBuilder, FormControl, FormGroup } from '@angular/forms';
import { Checkbox } from '@shared/components/form-inputs/components/checkbox/checkbox';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import { RolesService } from '../../services/roles.service';
import { DASHBOARD_SECTION_NAME } from '@shared/constants/roles';

@Component({
	selector: 'hyr-permissions-list',
	templateUrl: './permissions-list.component.html',
	styleUrls: ['./permissions-list.component.scss'],
})
export class PermissionsListComponent implements OnInit {
	@Input() formGroup: FormGroup = new FormGroup({});
	@Input() categoriesList: any[] = [];
	@Input() permissionsList: string[] = [];
	@Input() isViewMode = false;
	dashboardVisibilityPermissions: string[] = [];
	dashboardVisibilityPermissionsFormGroup: FormGroup[] = [];
	dashboardViewId = '';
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
	forms: any = {};
	permissionsControls: any[] = [];
	categoriesListIcons: string[] = [];

	constructor(
		private inputsGenerator: InputsGeneratorService,
		private fb: FormBuilder,
		private rolesService: RolesService,
	) {}

	ngOnInit(): void {
		this.rolesService.getPermissions().subscribe((result: any) => {
			this.setupPermissionsInputs(result);
			result.map((category: any, catIndex: number) => {
				this.addCategory(this.newCategory(category.key));
				this.setupGroups(category, catIndex);
			});
			this.setupCategoriesInputs(result);
			this.patchPreSelectedPermissions();
			if (this.isViewMode) {
				this.formGroup.disable();
			}
		});
	}

	// setup permission groups and permissions form controls
	setupGroups(category: any, catIndex: number): void {
		category?.permissions.map((permission: any) => {
			const groupName =
				(permission.name as string).substring(0, (permission.name as string).indexOf('_')) || permission.name;
			if (
				!this.permissionGroups(catIndex).controls.find((group: any) => {
					return group?.controls?.key?.value === groupName;
				})
			) {
				this.addGroup(catIndex, this.newGroup(groupName));
			}
			const formGroup = this.newPermission(
				permission._id,
				this.inputsGenerator.generateFormControl(
					new Checkbox({
						key: permission._id,
						label: `settings.roles.${permission.name}`,
						value: false,
						config: {
							hideTopLabel: true,
							isCard: true,
						},
					}),
				),
			);
			//To add dasboard section form groups
			if (permission.name.includes(DASHBOARD_SECTION_NAME)) {
				this.dashboardVisibilityPermissionsFormGroup.push(formGroup);
			}
			this.addPermissionInGroup(catIndex, groupName, formGroup);
		});
	}

	// setup permissions inputs
	setupPermissionsInputs(result: any): void {
		this.dashboardViewId = this.rolesService.getDasboardVisibilityPermissionsIdsWithDashboardView({
			permissionCategories: result,
		});
		result.forEach((item: any) => {
			item?.permissions?.forEach((perm: any) => {
				this.permissionsControls[perm._id] = new Checkbox({
					key: perm._id,
					label: `settings.roles.${perm.name}`,
					value: false,
					config: {
						hideTopLabel: true,
						isCard: true,
						isWithTextTruncate: true,
					},
				});
			});
		});
	}

	// setup categories checkboxes
	setupCategoriesInputs(result: any): void {
		this.categoriesList = result?.map((item: any) => {
			this.categoriesListIcons.push(item.icon);
			return new Checkbox({
				key: item.key,
				label: `settings.roles.${item.label}`,
				value: false,
				config: {
					hideTopLabel: true,
					isCard: true,
					isDot: true,
				},
			});
		});
	}

	// patch preselected permissions and categories
	patchPreSelectedPermissions(): void {
		this.categories().controls.forEach((category: any) => {
			category?.controls?.groups?.controls?.forEach((group: any) => {
				group?.controls?.permissions?.controls?.forEach((permission: AbstractControl) => {
					if (this.permissionsList.indexOf(permission.get('permission')?.value) > -1) {
						permission?.get('checked')?.patchValue(true);
						category?.controls?.checked?.patchValue(true);
					}
				});
			});
		});
		// change dashboard sections values to true if dashboard view is checked
		if (this.permissionsList.includes(this.dashboardViewId)) {
			this.rolesService.patchDashboardSectionValues({
				dashboardSectionsformGroups: this.dashboardVisibilityPermissionsFormGroup,
			});
		}
	}

	categories(): FormArray {
		return this.formGroup.get('categories') as FormArray;
	}

	newCategory(id: string): FormGroup {
		return this.fb.group({
			id: `${id}`,
			checked: false,
			groups: this.fb.array([]),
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

	addPermissionInGroup(catIndex: number, groupKey: string, permission: FormGroup): void {
		this.groupPermissions(catIndex, groupKey)?.push(permission);
	}

	newGroup(key: string): FormGroup {
		return this.fb.group({
			key,
			permissions: this.fb.array([]),
		});
	}
	addGroup(catIndex: number, group: FormGroup): void {
		this.permissionGroups(catIndex).push(group);
	}

	permissionGroups(catIndex: number): FormArray {
		return this.categories().at(catIndex).get('groups') as FormArray;
	}

	groupPermissions(catIndex: number, groupKey: string): FormArray {
		const group = this.permissionGroups(catIndex)?.controls?.find(
			(control: AbstractControl) => control.value?.key === groupKey,
		);
		return group?.get('permissions') as FormArray;
	}

	getPermissionGroupControl(id = ''): InputBase {
		return this.permissionsControls[id];
	}

	getCategory(index: number): FormGroup {
		return this.categories().controls[index] as FormGroup;
	}

	getGroupItem(catIndex: number, groupIndex: number, perIndex: number): FormGroup {
		return (this.permissionGroups(catIndex)?.at(groupIndex).get('permissions') as FormArray).at(
			perIndex,
		) as FormGroup;
	}

	checkboxUpdated({ formControl, permissionId }: { formControl: AbstractControl; permissionId: string }): void {
		const targetFormControlValue = formControl.get('checked')?.value;
		if (permissionId === this.dashboardViewId) {
			this.rolesService.enableOrDisableDashboardVisibilitySections({
				isDashboardViewChecked: targetFormControlValue,
				formGroup: this.dashboardVisibilityPermissionsFormGroup,
			});
		}
	}
}
