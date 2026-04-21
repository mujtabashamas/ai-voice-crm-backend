# Local Presence Dialing - Twilio Webhook Configuration

After deploying the code changes, you must manually configure all 7 phone numbers in the Twilio console.

## Phone Number Configuration

All phone numbers are configured in `config/twilio-numbers.json`:
- **Fallback Number:** +1 818 330 4793 (LA number)
- **Local Presence Numbers:** 7 numbers covering CA markets
- **Total Area Code Coverage:** 25 California area codes

To add/modify numbers, edit the JSON file directly.

## Webhook URLs

**Production API Base URL:** `https://api.ratereliefca.com`

### Voice Webhook
- **URL:** `https://api.ratereliefca.com/api/voice/twiml`
- **Method:** POST
- **Event:** A CALL COMES IN

### Messaging Webhook
- **URL:** `https://api.ratereliefca.com/api/sms/incoming`
- **Method:** POST
- **Event:** A MESSAGE COMES IN

## Phone Numbers to Configure

Configure each of these 7 numbers with the webhooks above:

1. **+1 202 555 0333** (Orange County - Irvine)
2. **+1 202 555 0444** (San Diego)
3. **+1 202 555 0566** (San Diego - Dulzura)
4. **+1 202 555 0111** (Inland Empire)
5. **+1 202 555 0666** (Bay Area - Walnut Creek)
6. **+1 202 555 0777** (San Diego)
7. **+1 818 330 4793** (Los Angeles - La Crescenta)

## Configuration Steps

For each phone number:

1. **Navigate to Twilio Console**
   - Go to https://console.twilio.com/
   - Click on "Phone Numbers" → "Manage" → "Active numbers"

2. **Select the Phone Number**
   - Click on the phone number from the list above

3. **Configure Voice Settings**
   - Scroll to "Voice & Fax" section
   - Under "A CALL COMES IN"
     - Select "Webhook"
     - Enter: `https://api.ratereliefca.com/api/voice/twiml`
     - Method: HTTP POST

4. **Configure Messaging Settings**
   - Scroll to "Messaging" section
   - Under "A MESSAGE COMES IN"
     - Select "Webhook"
     - Enter: `https://api.ratereliefca.com/api/sms/incoming`
     - Method: HTTP POST

5. **Save Configuration**
   - Click "Save" at the bottom of the page

6. **Repeat for All Numbers**
   - Repeat steps 2-5 for each of the 7 phone numbers

## Verification

After configuration, test each number:

1. **Test Voice:** Make a test call to verify the webhook is triggered
2. **Test SMS:** Send a test SMS to verify the webhook is triggered
3. **Check Logs:** Monitor your backend logs to ensure webhooks are received

## Area Code Mapping

The system automatically maps lead area codes to these regions:

### Orange County
- **Area Codes:** 949, 714, 657
- **Number:** +1 202 555 0333

### San Diego
- **Area Codes:** 619
- **Numbers:** +1 202 555 0444, +1 202 555 0566, +1 202 555 0777

### Inland Empire
- **Area Codes:** 951, 909, 760, 442
- **Number:** +1 202 555 0111

### Bay Area
- **Area Codes:** 925, 415, 628, 650, 408, 669, 510, 341, 707
- **Number:** +1 202 555 0666

### Los Angeles
- **Area Codes:** 818, 213, 323, 310, 424, 747, 626, 562
- **Number:** +1 818 330 4793 (also used as fallback)

### Other Area Codes
- **Fallback:** +1 818 330 4793 (LA number)

**Total Coverage:** 25 California area codes

## Notes

- All numbers must be configured for the system to work properly
- If a webhook is not configured, calls/SMS from that number will fail
- The system will automatically select the best local number based on the lead's area code
- Logs will show which number is selected for each call/SMS
