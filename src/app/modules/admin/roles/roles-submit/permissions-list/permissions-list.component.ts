import { InputBase } from './../../../../../shared/components/form-inputs/input-base';
import { Component, Input, OnInit } from '@angular/core';
import { AbstractControl, FormArray, FormBuilder, FormControl, FormGroup } from '@angular/forms';
import { Checkbox } from '@shared/components/form-inputs/components/checkbox/checkbox';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import { RolesService } from '../../services/roles.service';

@Component({
	selector: 'hyr-permissions-list',
	templateUrl: './permissions-list.component.html',
	styleUrls: ['./permissions-list.component.scss'],
})
export class PermissionsListComponent implements OnInit {
	@Input() formGroup: FormGroup = new FormGroup({});
	@Input() categoriesList = [];
	@Input() permissionsList: string[] = [];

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
	permissionsControls: any[] = [];
	constructor(
		private inputsGenerator: InputsGeneratorService,
		private fb: FormBuilder,
		private rolesService: RolesService,
	) {}

	ngOnInit(): void {
		this.rolesService.getPermissions().subscribe((result: any) => {
			result.map((category: any, catIndex: number) => {
				this.addCategory(this.newCategory(category.key));
				category.permissions.map((permission: any) => {
					const groupName = (permission.name as string).substring(
						0,
						(permission.name as string).indexOf('_'),
					);
					if (
						!this.groups(catIndex).controls.find((group: any) => {
							return group?.controls?.key?.value === groupName;
						})
					) {
						this.addGroup(catIndex, this.newGroup(groupName));
					}
					this.addPermissionInGroup(
						catIndex,
						groupName,
						this.newPermission(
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
						),
					);
					this.addPermission(
						catIndex,
						this.newPermission(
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
						),
					);
				});
			});
			this.controls = result.map((item: any) => {
				return item?.permissions?.map((perm: any) => {
					this.permissionsControls[perm._id] = new Checkbox({
						key: perm._id,
						label: `settings.roles.${perm.name}`,
						value: false,
						config: {
							hideTopLabel: true,
							isCard: true,
						},
					});
					return new Checkbox({
						key: perm._id,
						label: `settings.roles.${perm.name}`,
						value: false,
						config: {
							hideTopLabel: true,
							isCard: true,
						},
					});
				});
			});

			this.categoriesList = result.map((item: any) => {
				return new Checkbox({
					key: item.key,
					label: `settings.roles.${item.label}`,
					value: false,
					config: {
						hideTopLabel: true,
						isCard: true,
						icon: 'vpn_key',
					},
				});
			});
			// TODO: refactor and move to a separate function "patch pre selected"
			// this.categories().controls.forEach((category: any) => {
			// 	category.controls.groups.controls.forEach((group: any) => {
			// 		group.controls.permissions.controls.forEach((permission: AbstractControl) => {
			// 			permission.get;
			// 		});

			// 	});
			// });
			/**
             * category.controls.permissions.controls.map((permission: any) => {
					if (this.permissionsList.indexOf(permission.get('permission').value) > -1) {
						permission.get('checked').patchValue(true);
						category.controls.checked.patchValue(true);
					}
				});
             */
			console.log(this.formGroup);
		});
	}

	categories(): FormArray {
		return this.formGroup.get('categories') as FormArray;
	}
	newCategory(id: string): FormGroup {
		return this.fb.group({
			id: `${id}`,
			checked: false,
			permissions: this.fb.array([]),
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
	addPermission(catIndex: number, permission: FormGroup): void {
		this.permissions(catIndex).push(permission);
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
		this.groups(catIndex).push(group);
	}

	groups(catIndex: number): FormArray {
		return this.categories().at(catIndex).get('groups') as FormArray;
	}

	permissions(catIndex: number): FormArray {
		return this.categories().at(catIndex).get('permissions') as FormArray;
	}

	groupPermissions(catIndex: number, groupKey: string): FormArray {
		const group = (this.categories().at(catIndex).get('groups') as FormArray)?.controls?.find(
			(control: AbstractControl) => control.value?.key === groupKey,
		);
		// controls as FormArray)?.find((control: FormGroup) => control.value?.key === groupKey)
		return group?.get('permissions') as FormArray;
	}
	getPermissionGroupControl(id = ''): InputBase {
		return this.permissionsControls[id];
	}
	permission(catIndex: number, perIndex: number): FormGroup {
		return this.permissions(catIndex).at(perIndex) as FormGroup;
	}

	getCategory(index: number): FormGroup {
		return this.categories().controls[index] as FormGroup;
	}

	getGroupItem(catIndex: number, groupIndex: number, perIndex: number): FormGroup {
		// const item = (this.categories().at(catIndex).get('groups') as FormArray)?.controls?.find(
		// 	(control: AbstractControl) => control.value?.key === groupKey,
		// ) as FormGroup;
		return ((this.categories().at(catIndex).get('groups') as FormArray)
			?.at(groupIndex)
			.get('permissions') as FormArray).at(perIndex) as FormGroup;
	}

	getCategoryItem(index: number, perIndex: number): FormGroup {
		return this.permissions(index).controls[perIndex] as FormGroup;
	}
	checkboxUpdated(formControl: AbstractControl): void {
		const targetFC = formControl.get('checked');
		const is = (formControl.get('groups') as FormArray)?.controls?.some((group: AbstractControl) => {
			return (group?.get('permissions') as FormArray)?.controls?.some(
				(permission: AbstractControl) => permission.get('checked')?.value,
			);
		});
		targetFC?.patchValue(is);
	}
}
