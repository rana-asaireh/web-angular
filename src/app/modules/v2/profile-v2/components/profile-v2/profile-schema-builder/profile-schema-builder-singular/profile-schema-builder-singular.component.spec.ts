import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ProfileSchemaBuilderSingularComponent } from './profile-schema-builder-singular.component';

describe('ProfileSchemaBuilderSingularComponent', () => {
	let component: ProfileSchemaBuilderSingularComponent;
	let fixture: ComponentFixture<ProfileSchemaBuilderSingularComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [ProfileSchemaBuilderSingularComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(ProfileSchemaBuilderSingularComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
