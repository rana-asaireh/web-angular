import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SystemLanguagesComponent } from './system-languages.component';

describe('SystemLanguagesComponent', () => {
	let component: SystemLanguagesComponent;
	let fixture: ComponentFixture<SystemLanguagesComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [SystemLanguagesComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(SystemLanguagesComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
