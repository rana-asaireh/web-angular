import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ProfileSchemaBuilderDoubleTapComponent } from './profile-schema-builder-double-tap.component';

describe('ProfileSchemaBuilderDoubleTapComponent', () => {
	let component: ProfileSchemaBuilderDoubleTapComponent;
	let fixture: ComponentFixture<ProfileSchemaBuilderDoubleTapComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [ProfileSchemaBuilderDoubleTapComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(ProfileSchemaBuilderDoubleTapComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
