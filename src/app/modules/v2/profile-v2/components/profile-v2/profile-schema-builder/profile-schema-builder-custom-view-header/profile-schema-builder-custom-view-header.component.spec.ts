import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ProfileSchemaBuilderCustomViewHeaderComponent } from './profile-schema-builder-custom-view-header.component';

describe('ProfileSchemaBuilderCustomViewHeaderComponent', () => {
	let component: ProfileSchemaBuilderCustomViewHeaderComponent;
	let fixture: ComponentFixture<ProfileSchemaBuilderCustomViewHeaderComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [ProfileSchemaBuilderCustomViewHeaderComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(ProfileSchemaBuilderCustomViewHeaderComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
