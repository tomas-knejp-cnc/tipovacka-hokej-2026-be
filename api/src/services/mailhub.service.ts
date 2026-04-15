export async function authorizeMailhub(): Promise<string> {
    if (!process.env.MAILHUB_USER || !process.env.MAILHUB_PASSWORD) {
      throw new Error('MAILHUB_USER or MAILHUB_PASSWORD is not set');
    }
  
    const params = new URLSearchParams();
    params.append('username', process.env.MAILHUB_USER);
    params.append('password', process.env.MAILHUB_PASSWORD);
  
    const response: Response = await fetch('https://mailing-hub.cncenter.cz/token', {
      method: 'POST',
      headers: {
        accept: 'application/json',
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: params.toString(), // Correctly format the body
    });
  
    if (response.status !== 200) {
      console.error('Failed to authorize mailhub', response);
      throw new Error('Failed to authorize mailhub');
    }
  
    const data = (await response.json()) as { access_token: string };
  
    if (!data.access_token) {
      console.error('No access token in mailhub response', data);
      throw new Error('No access token in mailhub response');
    }
  
    return data.access_token;
  }
  
  export async function addContactToMailingHub(jwtToken: string, userEmail: string): Promise<any> {
    const response = await fetch('https://mailing-hub.cncenter.cz/api/smart-emailing/add-contact', {
      method: 'POST',
      body: JSON.stringify({
        to: userEmail,
        contactListId: 908,
      }),
      headers: {
        Authorization: `Bearer ${jwtToken}`,
        'Content-Type': 'application/json',
      },
    });
  
    if (response.status !== 200) {
      console.log(response);
      throw new Error('Failed to add contact to Mailing Hub');
    }
  
    const res = await response.json();
  
    console.log('Mailhub contact added:', res);
  
    return res;
  }
  