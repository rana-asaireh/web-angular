import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ProfileSchemaBuilderMultipleComponent } from './profile-schema-builder-multiple.component';

describe('ProfileSchemaBuilderMultipleComponent', () => {
	let component: ProfileSchemaBuilderMultipleComponent;
	let fixture: ComponentFixture<ProfileSchemaBuilderMultipleComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [ProfileSchemaBuilderMultipleComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(ProfileSchemaBuilderMultipleComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
