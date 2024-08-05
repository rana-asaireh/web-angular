import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ProfileSchemaBuilderComponent } from './profile-schema-builder.component';

describe('ProfileSchemaBuilderComponent', () => {
	let component: ProfileSchemaBuilderComponent;
	let fixture: ComponentFixture<ProfileSchemaBuilderComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [ProfileSchemaBuilderComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(ProfileSchemaBuilderComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
