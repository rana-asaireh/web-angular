import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ProfileSchemaBuilderMultipleBadgedValuesComponent } from './profile-schema-builder-multiple-badged-values.component';

describe('ProfileSchemaBuilderMultipleBadgedValuesComponent', () => {
	let component: ProfileSchemaBuilderMultipleBadgedValuesComponent;
	let fixture: ComponentFixture<ProfileSchemaBuilderMultipleBadgedValuesComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [ProfileSchemaBuilderMultipleBadgedValuesComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(ProfileSchemaBuilderMultipleBadgedValuesComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
