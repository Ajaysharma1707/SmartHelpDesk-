package Problem;
import java.util.*;
public class SumOfStrings {
	public static void main(String[]args) {
		Scanner sc=new Scanner(System.in);
		String n=sc.next();
		int sum=0;
		for(char ch:n.toCharArray()) {
			if(ch>='0'&&ch<'9') {
				sum+=ch-'0';
			}
			
		}
		System.out.println(sum+n.length());
	}

}
