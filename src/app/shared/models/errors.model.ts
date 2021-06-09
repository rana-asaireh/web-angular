import { HttpErrorResponse } from '@angular/common/http';

export interface Error {
	msg: string;
	param: string;
	location: string;
}

export interface ErrorResponse extends HttpErrorResponse {
	message: string;
	error: { errors: Error[] };
	status_code: number;
}
