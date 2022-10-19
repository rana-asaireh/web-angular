import { Component, ContentChild, OnInit, TemplateRef } from '@angular/core';

@Component({
	selector: 'hyr-auth-info-section',
	templateUrl: './auth-info-section.component.html',
	styleUrls: ['./auth-info-section.component.scss'],
})
export class AuthInfoSectionComponent implements OnInit {
	//@Input() authInfoSchema = {helloMsg: 'Hi!', mainMsg: 'Welcome back to HYRRD!', noteMsg: 'If you don’t have an account, you can Register here!'}
	@ContentChild('infoSectionTemplate') itemTemplateRef!: TemplateRef<any>;

	constructor() {}

	ngOnInit(): void {}
}
